'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Download, FileUp, RotateCcw, Save, Scale, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { clearPersistentDraft, loadPersistentDraft, savePersistentDraft } from '@/lib/storageAdapter';
import type { StrictCorrectionFeedback } from '@/lib/types';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const DRAFT_KEY = 'annale_copy_v1';

export default function AnnalesPage() {
  const { annales, submissions, isOnline, addSubmission, queueOfflineAnnale, showToast } = useApp();
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [selectedAnnaleId, setSelectedAnnaleId] = useState<string>('__libre__');
  const [customSubjectTitle, setCustomSubjectTitle] = useState('');
  const [openCorrections, setOpenCorrections] = useState<Record<string, boolean>>({});
  const [file, setFile] = useState<File | null>(null);
  const [pastedCopy, setPastedCopy] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<StrictCorrectionFeedback | null>(null);
  const draftLoadedRef = useRef(false);

  // Restore saved draft on mount (survives Android OS kill & reboot via @capacitor/preferences)
  useEffect(() => {
    void loadPersistentDraft<{ selectedAnnaleId?: string; customSubjectTitle?: string; pastedCopy?: string; savedAt?: string }>(DRAFT_KEY).then(
      (draft) => {
        if (draft) {
          if (draft.selectedAnnaleId) setSelectedAnnaleId(draft.selectedAnnaleId);
          if (draft.customSubjectTitle) setCustomSubjectTitle(draft.customSubjectTitle);
          if (draft.pastedCopy) setPastedCopy(draft.pastedCopy);
          if (draft.savedAt) setDraftSavedAt(draft.savedAt);
        }
        draftLoadedRef.current = true;
      }
    );
  }, []);

  // Auto-save draft every 3 seconds when typing
  useEffect(() => {
    if (!draftLoadedRef.current) return;
    const timer = setTimeout(() => {
      if (pastedCopy.trim().length > 0 || customSubjectTitle.trim().length > 0) {
        void savePersistentDraft(DRAFT_KEY, {
          selectedAnnaleId,
          customSubjectTitle,
          pastedCopy,
        }).then(() => setDraftSavedAt(new Date().toISOString()));
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [selectedAnnaleId, customSubjectTitle, pastedCopy]);

  const visibleAnnales = useMemo(() => annales.filter((a) => a.is_published), [annales]);
  const years = useMemo(
    () => ['all', ...Array.from(new Set(visibleAnnales.map((a) => String(a.year)))).sort((a, b) => Number(b) - Number(a))],
    [visibleAnnales]
  );

  const filtered = useMemo(
    () => visibleAnnales.filter((a) => yearFilter === 'all' || String(a.year) === yearFilter),
    [visibleAnnales, yearFilter]
  );

  const runSubmission = async () => {
    const isFree = selectedAnnaleId === '__libre__';
    const annale = isFree ? null : visibleAnnales.find((a) => a.id === selectedAnnaleId);
    if (!isFree && !annale) return;
    if (file && file.size > MAX_FILE_BYTES) {
      showToast('⚠️ Fichier trop volumineux (limite stricte : 10 Mo sur mobile et web).');
      return;
    }
    if (!file && pastedCopy.trim().length < 30) {
      showToast('⚠️ Déposez un fichier (PDF, DOCX, TXT, image) ou collez votre copie (≥ 30 car.).');
      return;
    }

    const effectiveTitle = isFree
      ? customSubjectTitle.trim() || 'Autre session / Sujet libre'
      : annale!.title;

    // Offline-first: if offline and text copy provided, enqueue into IndexedDB sync_queue
    if (!isOnline && pastedCopy.trim().length >= 30 && !file) {
      await queueOfflineAnnale({
        annaleId: isFree ? '__libre__' : annale!.id,
        annaleTitle: effectiveTitle,
        officialCorrection: annale?.official_correction || '',
        rubric: annale?.rubric || [],
        pastedText: pastedCopy.trim(),
        fileName: 'Copie hors-ligne.txt',
      });
      await clearPersistentDraft(DRAFT_KEY);
      setDraftSavedAt(null);
      return;
    }

    setSubmitting(true);
    setNetworkError(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000); // 90s generous timeout for 4G/LLM

    try {
      const fd = new FormData();
      fd.append('annaleId', isFree ? '__libre__' : annale!.id);
      fd.append('annaleTitle', effectiveTitle);
      fd.append('officialCorrection', annale?.official_correction || '');
      fd.append('rubric', JSON.stringify(annale?.rubric || []));
      if (file) fd.append('file', file);
      if (pastedCopy.trim()) fd.append('pastedText', pastedCopy.trim());

      const res = await fetch('/api/annales/correct', {
        method: 'POST',
        body: fd,
        cache: 'no-store',
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setNetworkError(data.error || 'Erreur serveur lors de l’analyse.');
        showToast(`❌ ${data.error || 'Erreur lors de l’analyse.'}`);
        return;
      }

      const fb: StrictCorrectionFeedback = data.feedback;
      setLatestResult(fb);
      addSubmission({
        id: `sub-${Date.now()}`,
        annale_id: isFree ? '__libre__' : annale!.id,
        annale_title: fb.coherence_sujet?.sujet_detecte || effectiveTitle,
        file_name: file ? file.name : 'Copie saisie en ligne.txt',
        strict_score: fb.strict_score,
        feedback: fb,
        created_at: new Date().toISOString(),
      });
      await clearPersistentDraft(DRAFT_KEY);
      setDraftSavedAt(null);
      showToast(`⚖️ Correction stricte terminée : ${fb.strict_score}/20`);
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      setNetworkError(
        isTimeout
          ? 'Délai dépassé (90 s) sur réseau lent. Votre texte est intact : cliquez sur Réessayer.'
          : 'Connexion réseau interrompue (4G/Wi-Fi). Votre texte est sauvegardé : cliquez sur Réessayer.'
      );
      showToast('❌ Connexion interrompue — votre brouillon est conservé.');
    } finally {
      clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    await runSubmission();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <section className="hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-rose">⚖️ Évaluation volontairement stricte & exigeante</span>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3.4vw, 2.45rem)', margin: '0.6rem 0 0.45rem' }}>
          Annales & Correction stricte de copies
        </h1>
        <p style={{ color: 'var(--muted)', maxWidth: 760 }}>
          Consultez les sujets et corrigés types officiels, puis déposez votre devoir (PDF, DOCX, TXT ou photo lisible) pour recevoir une notation exigeante sans complaisance, fondée sur les grilles officielles des jurys PERDIR.
        </p>
      </section>

      {/* FORMULAIRE DE DÉPÔT & CORRECTION STRICTE */}
      <section className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <FileUp size={18} /> Déposer une copie pour correction stricte
          </h2>
          <p style={{ fontSize: '0.83rem', color: 'var(--muted)', marginBottom: '1rem' }}>
            Formats acceptés : <code>.pdf</code>, <code>.docx</code>, <code>.txt</code>, <code>.png/.jpg/.webp</code> (max 10 Mo) ou texte collé directement.
          </p>

          <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Sujet d’annale de référence</label>
              <select className="select" style={{ width: '100%' }} value={selectedAnnaleId} onChange={(e) => setSelectedAnnaleId(e.target.value)}>
                <option value="__libre__">[Sujet libre] Autre session / Détection automatique du sujet</option>
                {visibleAnnales.map((a) => (
                  <option key={a.id} value={a.id}>
                    [{a.year}] {a.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedAnnaleId === '__libre__' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Intitulé du sujet (optionnel — détection automatique si vide)
                </label>
                <input
                  type="text"
                  className="input"
                  style={{ width: '100%' }}
                  placeholder="Ex. Session 2019 — LPO A, Cordées de la réussite et mobilité en bac pro"
                  value={customSubjectTitle}
                  onChange={(e) => setCustomSubjectTitle(e.target.value)}
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Fichier de votre copie (optionnel si texte collé — max 10 Mo)</label>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
                className="input"
                style={{ width: '100%' }}
                onChange={(e) => {
                  const picked = e.target.files?.[0] || null;
                  if (picked && picked.size > MAX_FILE_BYTES) {
                    showToast('⚠️ Fichier supérieur à 10 Mo : compressez-le avant envoi.');
                    e.target.value = '';
                    setFile(null);
                    return;
                  }
                  setFile(picked);
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Ou collez votre note / plan / devoir rédigé</label>
                {draftSavedAt && (
                  <span style={{ fontSize: '0.73rem', color: 'var(--emerald)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Save size={12} /> Brouillon sauvegardé ({new Date(draftSavedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })})
                  </span>
                )}
              </div>
              <textarea
                className="textarea"
                rows={7}
                style={{ width: '100%', resize: 'vertical' }}
                placeholder="Collez ici votre en-tête administratif, introduction, plan détaillé ou copie complète..."
                value={pastedCopy}
                onChange={(e) => setPastedCopy(e.target.value)}
              />
            </div>

            {networkError && (
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: 12,
                  background: 'rgba(244, 63, 94, 0.12)',
                  border: '1px solid rgba(244, 63, 94, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  fontSize: '0.83rem',
                }}
              >
                <span style={{ color: '#fb7185', fontWeight: 600 }}>⚠️ {networkError}</span>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                  disabled={submitting}
                  onClick={() => void runSubmission()}
                >
                  <RotateCcw size={14} /> Réessayer sans perdre mon texte
                </button>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Scale size={15} /> {submitting ? 'Analyse juridique et réglementaire en cours...' : 'Soumettre à la correction stricte'}
            </button>
          </form>
        </div>

        {/* RÉSULTAT DE LA CORRECTION */}
        <div className="card">
          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.5rem' }}>📋 Retour détaillé du correcteur</h2>
          {!latestResult ? (
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
              Déposez une copie à gauche pour obtenir votre note indicative stricte (/20), la grille critère par critère, vos points acquis, vos manques précis et des axes de réécriture concrets.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.87rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', padding: '0.85rem', borderRadius: 12, background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.35)' }}>
                <div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)', fontWeight: 700 }}>NOTE INDICATIVE STRICTE</div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: latestResult.strict_score >= 12 ? '#34d399' : latestResult.strict_score >= 9 ? '#fbbf24' : '#fb7185' }}>
                    {latestResult.strict_score} / 20
                  </div>
                </div>
                <span className="badge badge-indigo">
                  <Sparkles size={12} /> {latestResult.mode === 'gemini-strict' ? 'IA Gemini Strict' : 'Moteur Strict Serveur'}
                </span>
              </div>

              <p><strong>Verdict :</strong> {latestResult.verdict}</p>

              {latestResult.coherence_sujet && (
                <div
                  style={{
                    padding: '0.75rem 0.9rem',
                    borderRadius: 12,
                    border: latestResult.coherence_sujet.coherent
                      ? '1px solid rgba(59, 130, 246, 0.35)'
                      : '1px solid rgba(245, 158, 11, 0.55)',
                    background: latestResult.coherence_sujet.coherent
                      ? 'rgba(59, 130, 246, 0.1)'
                      : 'rgba(245, 158, 11, 0.14)',
                    fontSize: '0.83rem',
                  }}
                >
                  <div>
                    <strong>Sujet analysé :</strong> {latestResult.coherence_sujet.sujet_detecte}
                  </div>
                  {!latestResult.coherence_sujet.coherent && latestResult.coherence_sujet.alerte && (
                    <div style={{ marginTop: '0.35rem', color: 'var(--gold)', fontWeight: 600 }}>
                      ⚠️ {latestResult.coherence_sujet.alerte}
                    </div>
                  )}
                </div>
              )}

              {latestResult.plafond_applique && (
                <div
                  style={{
                    padding: '0.75rem 0.9rem',
                    borderRadius: 12,
                    border: '1px solid rgba(244, 63, 94, 0.55)',
                    background: 'rgba(244, 63, 94, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: 700,
                    color: '#fb7185',
                  }}
                >
                  <AlertOctagon size={18} />
                  <span>{latestResult.plafond_applique}</span>
                </div>
              )}

              <div
                style={{
                  padding: '0.9rem',
                  borderRadius: 12,
                  border: '1px solid rgba(244, 63, 94, 0.45)',
                  background: 'rgba(244, 63, 94, 0.08)',
                }}
              >
                <strong style={{ color: 'var(--rose)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.55rem' }}>
                  <ShieldAlert size={16} /> Erreurs juridiques, réglementaires et de posture détectées ({latestResult.erreurs_juridiques?.length || 0})
                </strong>
                {!latestResult.erreurs_juridiques || latestResult.erreurs_juridiques.length === 0 ? (
                  <p style={{ color: 'var(--emerald)', fontSize: '0.83rem' }}>
                    Aucune faute juridique, statutaire, budgétaire ou de rupture d’anonymat majeure détectée.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {latestResult.erreurs_juridiques.map((err, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '0.7rem 0.85rem',
                          borderRadius: 10,
                          background: 'var(--surface-solid)',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.3rem',
                          fontSize: '0.82rem',
                        }}
                      >
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="badge badge-rose">{err.categorie}</span>
                          <span className={`badge ${err.severite === 'eliminatoire' ? 'badge-rose' : 'badge-gold'}`}>
                            {err.severite === 'eliminatoire' ? 'ÉLIMINATOIRE' : 'FAUTE MAJEURE'}
                          </span>
                        </div>
                        <div style={{ fontStyle: 'italic', color: 'var(--text)' }}>« {err.extrait} »</div>
                        <div style={{ color: 'var(--muted)' }}>
                          <strong style={{ color: 'var(--rose)' }}>Règle violée :</strong> {err.regle_violee}
                        </div>
                        <div style={{ color: 'var(--muted)' }}>
                          <strong style={{ color: 'var(--emerald)' }}>Correction attendue :</strong> {err.correction_attendue}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <strong style={{ color: 'var(--emerald)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <CheckCircle2 size={15} /> Points acquis
                </strong>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                  {latestResult.points_acquis.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>

              <div>
                <strong style={{ color: 'var(--rose)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <AlertTriangle size={15} /> Manques précis & faiblesses sanctionnées
                </strong>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                  {latestResult.manques_precis.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>

              <div>
                <strong style={{ color: 'var(--gold)' }}>✍️ Axes de réécriture concrets</strong>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                  {latestResult.axes_reecriture.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </div>

              <table className="table">
                <thead>
                  <tr>
                    <th>Critère officiel</th>
                    <th>Note</th>
                    <th>Observation</th>
                  </tr>
                </thead>
                <tbody>
                  {latestResult.grille_detaillee.map((row, idx) => (
                    <tr key={idx}>
                      <td><strong>{row.critere}</strong></td>
                      <td><code>{row.note}</code></td>
                      <td style={{ color: 'var(--muted)' }}>{row.commentaire}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* BIBLIOTHÈQUE D'ANNALES */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.3rem' }}>📚 Bibliothèque d’annales & corrigés types</h2>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {years.map((y) => (
              <button
                key={y}
                type="button"
                className={`btn btn-sm ${yearFilter === y ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setYearFilter(y)}
              >
                {y === 'all' ? 'Toutes les années' : y}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2">
          {filtered.map((a) => {
            const isOpen = Boolean(openCorrections[a.id]);
            return (
              <article key={a.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-gold">Session {a.year}</span>
                  <span className="badge badge-blue">{a.exam_type}</span>
                </div>
                <h3 style={{ fontSize: '1.03rem' }}>{a.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{a.role_context}</p>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <a
                    href={a.subject_url}
                    target={a.subject_url.startsWith('http') ? '_blank' : undefined}
                    rel={a.subject_url.startsWith('http') ? 'noopener' : undefined}
                    download={!a.subject_url.startsWith('http')}
                    className="btn btn-emerald btn-sm"
                  >
                    <Download size={13} /> Sujet officiel
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setOpenCorrections((p) => ({ ...p, [a.id]: !p[a.id] }))}
                  >
                    {isOpen ? 'Masquer le corrigé type' : 'Voir le corrigé type & grille'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setSelectedAnnaleId(a.id);
                      window.scrollTo({ top: 160, behavior: 'smooth' });
                    }}
                  >
                    Déposer ma copie
                  </button>
                </div>

                {isOpen && (
                  <div style={{ marginTop: '0.4rem', padding: '0.85rem', borderRadius: 12, background: 'rgba(15,23,42,0.7)', border: '1px solid var(--border)', fontSize: '0.84rem' }}>
                    <p style={{ marginBottom: '0.55rem' }}><strong>Corrigé type :</strong> {a.official_correction}</p>
                    <strong>Grille officielle :</strong>
                    <ul style={{ paddingLeft: '1.15rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                      {a.rubric.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* HISTORIQUE DES COPIES DÉPOSÉES */}
      {submissions.length > 0 && (
        <section className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>🗂️ Historique de vos copies corrigées</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Annale</th>
                <th>Fichier</th>
                <th>Note stricte</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td>{new Date(s.created_at).toLocaleDateString('fr-FR')}</td>
                  <td>{s.annale_title}</td>
                  <td>{s.file_name}</td>
                  <td><strong>{s.strict_score} / 20</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
