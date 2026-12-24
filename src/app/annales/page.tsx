'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileUp, Scale, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { StrictCorrectionFeedback } from '@/lib/types';

export default function AnnalesPage() {
  const { annales, submissions, addSubmission, showToast } = useApp();
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [selectedAnnaleId, setSelectedAnnaleId] = useState(annales[0]?.id || '');
  const [openCorrections, setOpenCorrections] = useState<Record<string, boolean>>({});
  const [file, setFile] = useState<File | null>(null);
  const [pastedCopy, setPastedCopy] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestResult, setLatestResult] = useState<StrictCorrectionFeedback | null>(null);

  const visibleAnnales = useMemo(() => annales.filter((a) => a.is_published), [annales]);
  const years = useMemo(
    () => ['all', ...Array.from(new Set(visibleAnnales.map((a) => String(a.year)))).sort((a, b) => Number(b) - Number(a))],
    [visibleAnnales]
  );

  const filtered = useMemo(
    () => visibleAnnales.filter((a) => yearFilter === 'all' || String(a.year) === yearFilter),
    [visibleAnnales, yearFilter]
  );

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const annale = visibleAnnales.find((a) => a.id === selectedAnnaleId);
    if (!annale) return;
    if (!file && pastedCopy.trim().length < 30) {
      showToast('⚠️ Déposez un fichier (PDF, DOCX, TXT, image) ou collez votre copie (≥ 30 car.).');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('annaleId', annale.id);
      fd.append('annaleTitle', annale.title);
      fd.append('officialCorrection', annale.official_correction);
      fd.append('rubric', JSON.stringify(annale.rubric));
      if (file) fd.append('file', file);
      if (pastedCopy.trim()) fd.append('pastedText', pastedCopy.trim());

      const res = await fetch('/api/annales/correct', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(`❌ ${data.error || 'Erreur lors de l’analyse.'}`);
        return;
      }

      const fb: StrictCorrectionFeedback = data.feedback;
      setLatestResult(fb);
      addSubmission({
        id: `sub-${Date.now()}`,
        annale_id: annale.id,
        annale_title: annale.title,
        file_name: file ? file.name : 'Copie saisie en ligne.txt',
        strict_score: fb.strict_score,
        feedback: fb,
        created_at: new Date().toISOString(),
      });
      showToast(`⚖️ Correction stricte terminée : ${fb.strict_score}/20`);
    } catch {
      showToast('❌ Impossible de contacter l’API de correction.');
    } finally {
      setSubmitting(false);
    }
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
                {visibleAnnales.map((a) => (
                  <option key={a.id} value={a.id}>
                    [{a.year}] {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Fichier de votre copie (optionnel si texte collé)</label>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
                className="input"
                style={{ width: '100%' }}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Ou collez votre note / plan / devoir rédigé</label>
              <textarea
                className="textarea"
                rows={7}
                style={{ width: '100%', resize: 'vertical' }}
                placeholder="Collez ici votre en-tête administratif, introduction, plan détaillé ou copie complète..."
                value={pastedCopy}
                onChange={(e) => setPastedCopy(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Scale size={15} /> {submitting ? 'Analyse stricte en cours...' : 'Soumettre à la correction stricte'}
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
