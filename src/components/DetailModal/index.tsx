import styles from "./DetailModal.module.css";

// Este componente recibe 3 props:
// - isOpen: boolean que controla si el modal se ve
// - onClose: funcion que se ejecuta al cerrar el modal
// - children: el contenido que va dentro del modal
interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

function DetailModal({ isOpen, onClose, children }: DetailModalProps) {
  // Si isOpen es false, no renderizamos nada
  if (!isOpen) return null;

  return (
    // Contenedor general que cubre toda la pantalla
    <div className={styles.modalOverlay} onClick={onClose}>
      {/* El modal en si (el cuadro blanco) */}
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Boton X para cerrar */}
        <button className={styles.closeButton} onClick={onClose}>
          X
        </button>

        {/* Aqui va el contenido dinamico que pases como children */}
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}

export default DetailModal;
