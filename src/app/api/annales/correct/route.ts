import { NextRequest, NextResponse } from 'next/server';
import type { StrictCorrectionFeedback } from '@/lib/types';

const ALLOWED_EXTS = ['.pdf', '.docx', '.txt', '.md', '.png', '.jpg', '.jpeg', '.webp'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function runDeterministicStrictAnalysis(
  text: string,
  annaleTitle: string,
  rubric: string[]
): StrictCorrectionFeedback {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).length : 0;
  const lower = clean.toLowerCase();

  const hasHeader = /objet\s*:|à l['’]attention|acad[eé]mie|principal|proviseur|note\s+de\s+synth[eè]se/i.test(clean);
  const hasProblematic = /\?|probl[eé]matique|comment\s+/i.test(clean);
  const hasPlan = /(\bI\.\s|\bII\.\s|premi[eè]re partie|deuxi[eè]me partie|1\)\s|2\)\s)/i.test(clean);
  const hasLegalRefs = /(code de l['’][eé]ducation|l\.\s?\d|r\.\s?\d|d[eé]cret|circulaire|loi|boen|article\s+40|m9-6|cgfp)/i.test(clean);
  const hasInstances = /(conseil d['’]administration|conseil p[eé]dagogique|cesce|commission permanente|cvc|cvl|conseil [eé]cole-coll[eè]ge)/i.test(clean);
  const hasIndicators = /(indicateur|calendrier|horizon|court terme|moyen terme|tableau de bord|ips|ival|ivac|[eé]valuation)/i.test(clean);

  let score = 4.0;
  const pointsAcquis: string[] = [];
  const manques: string[] = [];
  const axes: string[] = [];

  if (words >= 350) {
    score += 2.5;
    pointsAcquis.push(`Volume rédigé substantiel (${words} mots analysés).`);
  } else if (words >= 120) {
    score += 1.0;
    manques.push(`Développement trop court (${words} mots) : insuffisant pour une note de synthèse de 5 heures.`);
    axes.push('Développer chaque sous-partie avec au moins 2 arguments croisant plusieurs documents du dossier.');
  } else {
    manques.push(`Copie très incomplète (${words} mots seulement) : un jury PERDIR sanctionne lourdement l’absence de développement.`);
    axes.push('Rédiger l’intégralité de la note (introduction problématisée, 2 parties / 4 sous-parties, conclusion opérationnelle).');
  }

  if (hasHeader) {
    score += 1.5;
    pointsAcquis.push('Codes administratifs et posture de chef d’établissement amorcés (en-tête / objet / destinataire).');
  } else {
    manques.push('Absence d’en-tête administratif complet (Timbre, Destinataire, Objet précis) — faute de forme majeure.');
    axes.push('Ajouter systématiquement : Académie / EPLE, Émetteur, Destinataire exact de la commande, Date et Objet précis.');
  }

  if (hasProblematic) {
    score += 1.5;
    pointsAcquis.push('Tentative de problématisation repérée.');
  } else {
    manques.push('Problématique absente ou trop descriptive : la copie ressemble à un simple résumé.');
    axes.push('Formuler une problématique managériale claire dans l’introduction avant l’annonce explicite du plan.');
  }

  if (hasPlan) {
    score += 2.0;
    pointsAcquis.push('Structure apparente repérable dans le devoir.');
  } else {
    manques.push('Plan apparent (I / II, A / B) non visible : lisibilité insuffisante pour un correcteur.');
    axes.push('Structurer la note en deux parties équilibrées avec titres opérationnels et phrases de transition.');
  }

  if (hasLegalRefs) {
    score += 2.0;
    pointsAcquis.push('Références réglementaires et juridiques mobilisées.');
  } else {
    manques.push('Ancrage juridique quasi absent : aucun texte précis (Code de l’éducation, décret, circulaire) cité.');
    axes.push('Appuyer chaque axe sur les textes exacts du dossier (articles L./R., circulaires 2024–2026) sans réciter hors-sol.');
  }

  if (hasInstances) {
    score += 1.5;
    pointsAcquis.push('Mobilisation pertinente des instances de l’EPLE (CA, Conseil pédagogique, CESCE...).');
  } else {
    manques.push('Gouvernance EPLE non explicitée : on ne voit pas quelles instances sont consultées ou délibèrent.');
    axes.push('Distinguier clairement ce qui relève du Conseil pédagogique (propose), du CESCE, de la CP et du CA (adopte).');
  }

  if (hasIndicators) {
    score += 1.5;
    pointsAcquis.push('Présence d’une logique de suivi, calendrier ou indicateurs d’évaluation.');
  } else {
    manques.push('Absence d’indicateurs chiffrés et d’échéancier réaliste pour piloter les propositions.');
    axes.push('Associer à chaque action un responsable, une échéance (court/moyen/long terme) et 2 indicateurs de suivi.');
  }

  // Strict cap so incomplete work is never inflated
  if (words < 150) score = Math.min(score, 7.5);
  else if (words < 300) score = Math.min(score, 10.5);
  score = Math.max(1.5, Math.min(16.5, Math.round(score * 2) / 2));

  if (pointsAcquis.length === 0) {
    pointsAcquis.push('Effort d’engagement dans l’exercice — base à retravailler intégralement sur la méthode.');
  }

  const verdict =
    score >= 13
      ? `Copie sérieuse sur « ${annaleTitle} », mais perfectible sur la précision juridique et l’opérationnalité pour sécuriser l’admissibilité.`
      : score >= 10
      ? `Niveau juste limite d’admissibilité (${score}/20) : des bases sont présentes mais plusieurs attendus essentiels du jury restent insuffisamment traités.`
      : `Travail insuffisant en l’état (${score}/20) au regard des exigences strictes d’un jury PERDIR : reprise méthodologique indispensable.`;

  const grille = (rubric.length ? rubric : ['Posture', 'Cadre juridique', 'Plan apparent', 'Opérationnalité', 'Expression']).slice(0, 5).map((crit, idx) => {
    const partial = Math.max(0.5, Math.min(4, Math.round(((score / 20) * 4 + (idx % 2 === 0 ? 0.25 : -0.25)) * 2) / 2));
    return {
      critere: crit,
      note: `${partial}/4`,
      commentaire:
        partial >= 2.5
          ? 'Élément présent mais à renforcer par des références plus précises et contextualisées.'
          : 'Insuffisamment démontré dans la copie ; risque de perte de points importante devant le jury.',
    };
  });

  // Detect unexplained acronyms
  if (/\b(eple|dhg|cesce|ppms|rgp|ivac|ival)\b/i.test(lower) && !/établissement public local/i.test(lower)) {
    manques.push('Sigles employés sans explicitation à la première occurrence (point systématiquement sanctionné par les jurys).');
    axes.push('Expliciter chaque sigle lors de sa première apparition dans la copie.');
  }

  return {
    strict_score: score,
    verdict,
    points_acquis: pointsAcquis,
    manques_precis: manques,
    axes_reecriture: axes,
    grille_detaillee: grille,
    mode: 'moteur-strict-local',
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const annaleTitle = String(formData.get('annaleTitle') || 'Annale PERDIR');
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

    const geminiKey = process.env.GEMINI_API_KEY || '';
    const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (geminiKey && !geminiKey.includes('votre_cle')) {
      const prompt = `Tu es un président de jury PERDIR (Éducation nationale) réputé pour sa rigueur.
Évalue la copie déposée pour le sujet : "${annaleTitle}".
Corrigé officiel de référence : ${officialCorrection}
Grille officielle : ${rubric.join(' | ')}

CONSIGNES DE NOTATION STRICTES :
- Sois bienveillant sur le fond mais VOLONTAIREMENT STRICT ET EXIGEANT (ne jamais survaloriser un travail court, hors-sujet, imprécis ou sans cadre juridique).
- Sanctionne l'absence d'en-tête administratif, de problématique, de plan apparent en 2 parties, de citations juridiques ou de sigles explicités.
- Retourne UNIQUEMENT un JSON valide :
{
  "strict_score": 11.5,
  "verdict": "...",
  "points_acquis": ["..."],
  "manques_precis": ["..."],
  "axes_reecriture": ["..."],
  "grille_detaillee": [{"critere":"...", "note":"2/4", "commentaire":"..."}]
}`;

      const parts: Array<Record<string, unknown>> = [{ text: prompt }];
      if (extractedText) parts.push({ text: `COPIE DU CANDIDAT :\n${extractedText.slice(0, 18000)}` });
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
            generationConfig: { temperature: 0.25, responseMimeType: 'application/json' },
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
          const parsed = JSON.parse(visibleText);
          return NextResponse.json({
            feedback: {
              ...parsed,
              mode: 'gemini-strict',
            },
          });
        } catch {
          // fallback below
        }
      }
    }

    const fallbackText = extractedText || `Document déposé (${file?.name || 'copie'}). Ajoutez GEMINI_API_KEY pour l’OCR/lecture directe des PDF et images.`;
    const feedback = runDeterministicStrictAnalysis(fallbackText, annaleTitle, rubric);
    return NextResponse.json({ feedback });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur interne';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
