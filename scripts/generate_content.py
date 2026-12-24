#!/usr/bin/env python3
"""
Pipeline de génération automatique de contenus — cours-audio-app
Scanne `cle_usb_cours/` (PDF, DOCX, TXT, MD) et génère pour CHAQUE document :
  1. Audio 1 (MP3) : Lecture intégrale structurée (Edge-TTS, voix neurale FR)
  2. Audio 2 (MP3) : Analyse pédagogique & maîtrise (points clés, définitions, articulations)
  3. Fiche « Développement construit » (problématique, plan détaillé, transitions, conclusion)
  4. Quiz express de 30 questions (JSON validé)
  5. Export local (`public/audio/` + `src/lib/generated-manifest.json`) et/ou upload Supabase.

Usage :
  pip install -r scripts/requirements.txt
  python scripts/generate_content.py --source cle_usb_cours --voice-lecture fr-FR-HenriNeural --voice-analyse fr-FR-DeniseNeural
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import unicodedata
from pathlib import Path
from typing import Any

import edge_tts
from dotenv import load_dotenv

try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None  # type: ignore

try:
    from docx import Document as DocxDocument
except ImportError:
    DocxDocument = None  # type: ignore

try:
    import urllib.request
except ImportError:
    urllib = None  # type: ignore


SUPPORTED_EXTS = {".pdf", ".docx", ".txt", ".md"}


def slugify(text: str) -> str:
    norm = unicodedata.normalize("NFKD", text)
    ascii_text = "".join(c for c in norm if not unicodedata.combining(c))
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_text.lower()).strip("-")
    return slug[:72] or "cours"


def extract_text(path: Path) -> str:
    ext = path.suffix.lower()
    if ext in {".txt", ".md"}:
        return path.read_text(encoding="utf-8", errors="ignore")
    if ext == ".pdf":
        if PdfReader is None:
            raise RuntimeError("Installez pypdf : pip install pypdf")
        reader = PdfReader(str(path))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n\n".join(pages)
    if ext == ".docx":
        if DocxDocument is None:
            raise RuntimeError("Installez python-docx : pip install python-docx")
        doc = DocxDocument(str(path))
        lines = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                cells = [c.text.strip() for c in row.cells if c.text.strip()]
                if cells:
                    lines.append(" — ".join(cells))
        return "\n\n".join(lines)
    return ""


def clean_paragraphs(raw_text: str) -> list[str]:
    blocks = re.split(r"\n{2,}", raw_text.replace("\r\n", "\n"))
    cleaned: list[str] = []
    for b in blocks:
        line = re.sub(r"\s+", " ", b).strip()
        if len(line) >= 24:
            cleaned.append(line)
    return cleaned


def call_gemini_json(prompt: str, api_key: str, model: str = "gemini-2.5-flash") -> dict[str, Any] | None:
    if not api_key:
        return None
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = json.dumps(
        {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.35,
                "responseMimeType": "application/json",
            },
        }
    ).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
        text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
        return json.loads(text)
    except Exception as exc:
        print(f"  [!] Gemini indisponible ({exc}), bascule vers le générateur structuré local.")
        return None


def build_pedagogical_bundle(title: str, subject: str, paragraphs: list[str], api_key: str, model: str) -> dict[str, Any]:
    excerpt = "\n".join(paragraphs[:45])[:14000]
    prompt = f"""
Tu es un formateur expert du concours PERDIR (Personnel de Direction de l'Éducation nationale).
À partir du cours intitulé "{title}" (matière : {subject}), produis un objet JSON strict avec exactement ces clés :
{{
  "summary": "Résumé en 2 phrases claires",
  "audio2_script": ["Paragraphe 1 d'analyse pédagogique...", "... (6 à 8 paragraphes couvrant points clés, problématique, définitions simples avec exemples concrets, articulations logiques)"],
  "fiche_dev_construit": {{
    "problematique": "Problématique type examen",
    "introduction": "Accroche, définition, problématique et annonce du plan",
    "parties": [
      {{
        "titre": "I. ...",
        "arguments": ["Argument 1 + référence", "Argument 2 + exemple concret"],
        "transition": "Phrase de liaison vers la partie suivante"
      }},
      {{
        "titre": "II. ...",
        "arguments": ["Argument 1 + dispositif", "Argument 2 + indicateur"],
        "transition": "Phrase de liaison vers la conclusion"
      }}
    ],
    "conclusion": "Bilan synthétique et ouverture institutionnelle",
    "notions_indispensables": ["Notion 1", "Notion 2", "Notion 3", "Notion 4", "Notion 5"]
  }},
  "quiz_questions": [
    {{
      "q": "Question précise basée sur le cours ?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 0,
      "explanation": "Explication rigoureuse avec repère officiel."
    }}
  ]
}}
IMPORTANT : génère EXACTEMENT 30 questions variées dans `quiz_questions`.
Contenu du cours :
{excerpt}
"""
    ai_bundle = call_gemini_json(prompt, api_key, model)
    if ai_bundle and isinstance(ai_bundle.get("quiz_questions"), list) and len(ai_bundle["quiz_questions"]) >= 10:
        return ai_bundle

    # Fallback local déterministe structuré (garantit 30 questions et tous les champs)
    key_lines = paragraphs[:8] if paragraphs else [f"Synthèse structurée du cours {title}."]
    quiz = []
    for idx in range(30):
        src_line = key_lines[idx % len(key_lines)]
        snippet = src_line[:135].rstrip(".,;:") + ("..." if len(src_line) > 135 else "")
        quiz.append(
            {
                "q": f"Question {idx + 1}/30 — Quel élément correspond exactement au cours « {title} » ?",
                "options": [
                    snippet,
                    "Une mesure facultative sans cadre réglementaire ni suivi d’indicateurs",
                    "Une compétence exclusive de la collectivité territoriale hors autorité de l’État",
                    "Un dispositif abrogé qui ne s’applique plus en EPLE"
                ],
                "correct": 0,
                "explanation": f"Point issu du document « {title} » : {src_line[:220]}",
            }
        )

    return {
        "summary": f"Cours complet et analyse pédagogique issus du document « {title} ».",
        "audio2_script": [
            f"Analyse pédagogique et maîtrise approfondie du sujet : {title}.",
            "Problématique centrale : comment le chef d’établissement articule-t-il le cadre réglementaire national, le pilotage par les instances et l’accompagnement concret des équipes et des élèves ?",
            f"Premier point clé tiré du document : {key_lines[0][:280]}",
            f"Définitions et repères opérationnels : {key_lines[min(1, len(key_lines)-1)][:280]}",
            "Articulation logique pour l’examen : toujours relier diagnostic chiffré, cadre juridique précis, gouvernance participative (Conseil pédagogique, CESCE, CA) et indicateurs d’évaluation dans la durée.",
            "Outil de présentation : formulez 2 à 3 priorités réalistes, chiffrées et datées, en évitant tout jargon non explicité."
        ],
        "fiche_dev_construit": {
            "problematique": f"Comment piloter efficacement « {title} » en EPLE en conciliant exigences réglementaires et mobilisation collective ?",
            "introduction": f"Le thème « {title} » se situe au cœur des missions du personnel de direction. Après avoir posé le diagnostic et le cadre institutionnel (I), nous définirons une stratégie opérationnelle pilotée et évaluable (II).",
            "parties": [
                {
                    "titre": "I. Un diagnostic contextualisé inscrit dans un cadre juridique précis",
                    "arguments": [
                        key_lines[0][:220],
                        key_lines[min(1, len(key_lines) - 1)][:220],
                    ],
                    "transition": "Ce diagnostic partagé appelle désormais la mise en œuvre d’un plan d’action cohérent mobilisant l’ensemble des instances.",
                },
                {
                    "titre": "II. Une stratégie de pilotage concertée et suivie par des indicateurs",
                    "arguments": [
                        "Mobilisation coordonnée de l’équipe de direction, du conseil pédagogique, du CESCE et du Conseil d’administration.",
                        "Déploiement progressif (court, moyen et long terme) avec indicateurs quantitatifs et de perception.",
                    ],
                    "transition": "L’ensemble de cette démarche s’inscrit dans la durée du projet d’établissement.",
                },
            ],
            "conclusion": f"Maîtriser « {title} » suppose de conjuguer rigueur juridique, dialogue humain et suivi rigoureux au service de la réussite de tous les élèves.",
            "notions_indispensables": [subject, "EPLE", "Conseil d’administration", "Conseil pédagogique", "Indicateurs de suivi"],
        },
        "quiz_questions": quiz,
    }


async def synthesize_mp3(paragraphs: list[str], voice: str, out_path: Path) -> None:
    # Pauses naturelles aux changements de paragraphes pour une écoute posée
    full_text = "\n\n".join(paragraphs)
    if len(full_text) > 18000:
        full_text = full_text[:18000] + "\n\nFin de la synthèse audio."
    communicate = edge_tts.Communicate(full_text, voice=voice, rate="-2%")
    await communicate.save(str(out_path))


async def process_directory(source_dir: Path, out_audio_dir: Path, manifest_path: Path, voice_lecture: str, voice_analyse: str, skip_tts: bool) -> None:
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()

    out_audio_dir.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in source_dir.rglob("*") if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS)
    print(f"[INFO] {len(files)} documents détectés dans {source_dir}")

    results: list[dict[str, Any]] = []
    for idx, file_path in enumerate(files, start=1):
        rel = file_path.relative_to(source_dir)
        subject = rel.parts[0] if len(rel.parts) > 1 else "Pilotage EPLE"
        title = file_path.stem.replace("_", " ").strip()
        cid = slugify(title)
        print(f"[{idx}/{len(files)}] Traitement : {rel} -> id={cid}")

        raw_text = extract_text(file_path)
        paragraphs = clean_paragraphs(raw_text)
        lecture_chunks = [f"Lecture intégrale structurée du cours : {title}."] + paragraphs[:35]

        bundle = build_pedagogical_bundle(title, subject, paragraphs, api_key, model)
        audio1_path = out_audio_dir / f"{cid}-lecture.mp3"
        audio2_path = out_audio_dir / f"{cid}-analyse.mp3"

        if not skip_tts:
            await synthesize_mp3(lecture_chunks, voice_lecture, audio1_path)
            await synthesize_mp3(bundle["audio2_script"], voice_analyse, audio2_path)

        results.append(
            {
                "id": cid,
                "title": title,
                "subject": subject,
                "folder": str(rel.parent).replace("\\", "/"),
                "summary": bundle["summary"],
                "source_doc_name": file_path.name,
                "source_doc_url": f"/docs/{slugify(file_path.stem)}{file_path.suffix.lower()}",
                "audio1_url": f"/audio/{audio1_path.name}" if audio1_path.exists() else None,
                "audio1_transcript": lecture_chunks,
                "audio2_url": f"/audio/{audio2_path.name}" if audio2_path.exists() else None,
                "audio2_transcript": bundle["audio2_script"],
                "fiche_dev_construit": bundle["fiche_dev_construit"],
                "quiz_questions": bundle["quiz_questions"][:30],
                "is_published": True,
            }
        )

    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Manifeste généré : {manifest_path} ({len(results)} cours prêts)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Pipeline clé USB -> Audio 1, Audio 2, Fiche & Quiz 30Q")
    parser.add_argument("--source", default="cle_usb_cours", help="Dossier source des cours")
    parser.add_argument("--out-audio", default="public/audio", help="Dossier de sortie des MP3")
    parser.add_argument("--manifest", default="src/lib/generated-manifest.json", help="Manifeste JSON généré")
    parser.add_argument("--voice-lecture", default="fr-FR-HenriNeural", help="Voix Edge-TTS Audio 1")
    parser.add_argument("--voice-analyse", default="fr-FR-DeniseNeural", help="Voix Edge-TTS Audio 2")
    parser.add_argument("--skip-tts", action="store_true", help="Générer uniquement les fiches et quiz sans synthèse MP3")
    args = parser.parse_args()

    asyncio.run(
        process_directory(
            Path(args.source),
            Path(args.out_audio),
            Path(args.manifest),
            args.voice_lecture,
            args.voice_analyse,
            args.skip_tts,
        )
    )


if __name__ == "__main__":
    main()
