/* Confirmação com o <dialog> nativo (#30): showModal() deixa o fundo inerte, prende o foco no diálogo,
   fecha com Esc e põe o foco em "Cancelar" (autofocus). O foco volta para quem abriu: o Chrome já faz isso,
   e o opener.focus() cobre o Safari, onde o clique não dá foco ao botão */
export default function Modal({ animateClasses = [] }) {
  const element = document.querySelector("dialog.modal");
  const cancelButton = element.querySelector("[data-cancel]");
  let opener = null;

  /* Abre o diálogo guardando o elemento que o acionou */
  function open(event) {
    opener = event && event.currentTarget ? event.currentTarget : document.activeElement;
    element.classList.add(...animateClasses);
    element.showModal();
  }

  /* Fecha o diálogo; o evento "close" (também do Esc) devolve o foco */
  function close() {
    element.close();
  }

  element.addEventListener("close", () => {
    element.classList.remove(...animateClasses);
    if (opener) opener.focus();
  });
  cancelButton.addEventListener("click", close);
  return { open, close };
}
/* Fim de modal.js */
