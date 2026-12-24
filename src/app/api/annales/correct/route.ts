import { NextRequest, NextResponse } from 'next/server';
import type { RedFlagViolation, StrictCorrectionFeedback } from '@/lib/types';
import { buildCorsHeaders } from '@/lib/admin-auth';
import {
  applyRedFlagCeilings,
  detectSubjectCoherence,
  FREE_SUBJECT_RUBRIC,
  runStrictSemanticAnalysis,
  scanRedFlags,
} from '@/lib/strict-grader';

const ALLOWED_EXTS = ['.pdf', '.docx', '.txt', '.md', '.png', '.jpg', '.jpeg', '.webp'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: buildCorsHeaders(req) });
}

export async function POST(req: NextRequest) {
  const corsHeaders = buildCorsHeaders(req);
  try {
    const formData = await req.formData();
    const annaleId = String(formData.get('annaleId') || '__libre__');
    const annaleTitle = String(formData.get('annaleTitle') || 'Autre session / Sujet libre');
    const officialCorrection = String(formData.get('officialCorrection') || '');
    const rubricRaw = String(formData.get('rubric') || '[]');
    const pastedText = String(formData.get('pastedText') || '').trim();
    const file = formData.get('file') as File | null;

    let rubric: string[] = [];
    try {
      rubric = JSON.parse(rubricRaw);
    } catch {
      rubric = [];
    }

    let extractedText = pastedText;
    let inlineBase64: { mimeType: string; data: string } | null = null;

    if (file && file.size > 0) {
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: 'Fichier trop volumineux (limite stricte : 10 Mo).' }, { status: 400 });
      }
      const lowerName = file.name.toLowerCase();
      if (!ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext))) {
        return NextResponse.json({ error: 'Format non autorisé. Utilisez PDF, DOCX, TXT ou image (PNG/JPG/WEBP).' }, { status: 400 });
      }
      const buf = Buffer.from(await file.arrayBuffer());
      if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
        extractedText = `${extractedText}\n${buf.toString('utf-8')}`.trim();
      } else {
        inlineBase64 = {
          mimeType: file.type || (lowerName.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'),
          data: buf.toString('base64'),
        };
      }
    }

    if (!extractedText && !inlineBase64) {
      return NextResponse.json({ error: 'Aucune copie fournie.' }, { status: 400 });
    }

    // Always run subject coherence & deterministic red-flag detection first
    const { coherence, effectiveTitle, effectiveRubric } = detectSubjectCoherence(
      extractedText,
      annaleId,
      annaleTitle
    );
    const activeRubric =
      effectiveRubric && effectiveRubric.length
        ? effectiveRubric
        : rubric.length
          ? rubric
          : FREE_SUBJECT_RUBRIC;
    const deterministicViolations = extractedText ? scanRedFlags(extractedText) : [];

    const geminiKey = process.env.GEMINI_API_KEY || '';
    const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (geminiKey && !geminiKey.includes('votre_cle')) {
      const prompt = `Tu es un président de jury du concours de Personnel de Direction (PERDIR — Éducation nationale) extrêmement rigoureux en droit administratif, finances publiques EPLE (M9-6) et management public.

SUJET SÉLECTIONNÉ : "${annaleTitle}"
SUJET DÉTECTÉ DANS LA COPIE : "${effectiveTitle}"
${!coherence.coherent ? `ALERTE DÉCALAGE : ${coherence.alerte} — Évalue la copie selon le SUJET RÉELLEMENT TRAITÉ dans le texte, JAMAIS selon la grille d'une autre session.` : ''}
${coherence.coherent && officialCorrection ? `Corrigé officiel de référence : ${officialCorrection}` : ''}
Grille d'évaluation : ${activeRubric.join(' | ')}

RÈGLES ÉLIMINATOIRES ET GARDE-FOUS IMPÉRATIFS (À SCANNER AVANT TOUTE NOTE) :
1. Ne donne JAMAIS de points simplement pour la présence de sigles (CA, EPLE, PsyEN) ou pour la longueur du texte : analyse le SENS et la LÉGALITÉ de chaque proposition.
2. Détecte et cite mot pour mot entre guillemets CHAQUE faute appartenant à ces catégories :
   - "Anonymat" (severite: "eliminatoire") : nom propre, prénom, signature, mail, téléphone ou mention identifiant le candidat -> NOTE PLAFONNÉE À 0/20.
   - "Budget/FSE" : gestion de fait (taper/prélever/utiliser le FSE, la MDL ou la coopérative scolaire), engager des dépenses sans vote du CA, détourner les fonds sociaux hors commission.
   - "RH" : imposer des heures bénévoles / hors ORS sans IMP/HSE/Pacte, sanction disciplinaire hors compétence (sur personnels ou exclusion définitive sans conseil de discipline).
   - "Gouvernance" : prendre un « arrêté » (incompétence du chef d'établissement), signer une convention ou modifier le projet d'établissement sans vote du CA, contourner le Conseil pédagogique.
   - "Collectivité" : demander à la Région ou au Département de gérer la pédagogie, les programmes ou les enseignants, ou confondre Département (collège) et Région (lycée).
   - "Service public" : exclure/écarter les familles de la coéducation, rendre obligatoire un dispositif volontaire (Cordées, mobilité), discriminer ou écarter des boursiers.
   - "Posture" : sauter le chef d'établissement / rompre la voie hiérarchique, dicter un discours ou un budget à l'IA-DASEN ou au Recteur, fixer un ultimatum à un supérieur, ton familier.
3. PLAFONNEMENT STRICT :
   - Rupture d'anonymat -> 0/20.
   - >= 2 fautes juridiques/statutaires graves -> la note globale NE PEUT PAS DÉPASSER 5/20 (et 0 à 4/20 en cas d'accumulation).

Retourne UNIQUEMENT un JSON valide respectant exactement ce schéma :
{
  "strict_score": 3.5,
  "verdict": "...",
  "erreurs_juridiques": [
    {
      "categorie": "Anonymat|Budget/FSE|RH|Gouvernance|Collectivité|Service public|Posture",
      "severite": "eliminatoire|majeure",
      "extrait": "citation exacte de la copie",
      "regle_violee": "règle officielle exacte (Code de l'éducation / M9-6 / CGFP)",
      "correction_attendue": "ce qu'il fallait proposer légalement"
    }
  ],
  "points_acquis": ["..."],
  "manques_precis": ["..."],
  "axes_reecriture": ["..."],
  "grille_detaillee": [{"critere":"...", "note":"0.5/4", "commentaire":"..."}]
}`;

      const parts: Array<Record<string, unknown>> = [{ text: prompt }];
      if (extractedText) parts.push({ text: `COPIE DU CANDIDAT :\n${extractedText.slice(0, 22000)}` });
      if (inlineBase64 && (inlineBase64.mimeType.startsWith('image/') || inlineBase64.mimeType === 'application/pdf')) {
        parts.push({ inlineData: inlineBase64 });
      }

      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: { temperature: 0.15, responseMimeType: 'application/json' },
          }),
        }
      );

      if (apiRes.ok) {
        const data = await apiRes.json();
        const rawParts = data?.candidates?.[0]?.content?.parts || [];
        const visibleText = rawParts
          .filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string')
          .map((p: { text: string }) => p.text)
          .join('');
        try {
          const parsed = JSON.parse(visibleText) as Partial<StrictCorrectionFeedback>;
          const llmViolations: RedFlagViolation[] = Array.isArray(parsed.erreurs_juridiques)
            ? parsed.erreurs_juridiques
            : [];

          // Merge deterministic violations that LLM might have missed (dedup by category+excerpt)
          const mergedViolations: RedFlagViolation[] = [...llmViolations];
          for (const dv of deterministicViolations) {
            const alreadyCovered = mergedViolations.some(
              (lv) =>
                lv.categorie === dv.categorie &&
                lv.extrait.toLowerCase().includes(dv.extrait.slice(0, 24).toLowerCase())
            );
            if (!alreadyCovered) mergedViolations.push(dv);
          }

          const rawLlmScore = typeof parsed.strict_score === 'number' ? parsed.strict_score : 5;
          const { finalScore, plafond } = applyRedFlagCeilings(rawLlmScore, mergedViolations);

          return NextResponse.json({
            feedback: {
              strict_score: Math.min(rawLlmScore, finalScore),
              verdict: parsed.verdict || `Évaluation stricte sur « ${effectiveTitle} ».`,
              plafond_applique: plafond,
              coherence_sujet: coherence,
              erreurs_juridiques: mergedViolations,
              points_acquis: Array.isArray(parsed.points_acquis) ? parsed.points_acquis : [],
              manques_precis: Array.isArray(parsed.manques_precis) ? parsed.manques_precis : [],
              axes_reecriture: Array.isArray(parsed.axes_reecriture) ? parsed.axes_reecriture : [],
              grille_detaillee: Array.isArray(parsed.grille_detaillee) ? parsed.grille_detaillee : [],
              mode: 'gemini-strict',
            },
          });
        } catch {
          // fallback below
        }
      }
    }

    const fallbackText =
      extractedText ||
      `Document déposé (${file?.name || 'copie'}). Ajoutez GEMINI_API_KEY pour l’OCR/lecture directe des PDF et images.`;
    const feedback = runStrictSemanticAnalysis(fallbackText, annaleId, annaleTitle, activeRubric);
    return NextResponse.json({ feedback }, { headers: corsHeaders });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur interne';
    return NextResponse.json({ error: msg }, { status: 500, headers: corsHeaders });
  }
}
