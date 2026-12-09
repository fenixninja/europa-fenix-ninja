import React from "react";
import type { AuditFlashcard } from "../data/guideInteractions";
import FenixFlashcardDeck from "./FenixFlashcardDeck";

interface Props {
  cards: AuditFlashcard[];
}

export default function GuideFlashcards({ cards }: Props) {
  return (
    <FenixFlashcardDeck
      title="Flashcards de Auditoría"
      accentTitle="AESIA"
      hintLabel="Clic para girar"
      frontActionLabel="Ver evidencia exigida"
      backActionLabel="Volver a la pregunta"
      backHeaderLabel="Respuesta y evidencia"
      cards={cards.map((c) => ({
        tag: c.tag,
        front: c.question,
        back: c.evidence,
      }))}
    />
  );
}
