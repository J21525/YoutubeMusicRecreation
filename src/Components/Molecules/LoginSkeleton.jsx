import AtomoSkeleton from '../Atoms/generalSkeleton.jsx';
import '../Molecules/LoginSkeleton.css';

// Esqueleto del formulario mientras se verifican las credenciales: así no se ven campos "vacíos" ni datos sin cargar
function LoginSkeleton({ message = 'Verificando credenciales…' }) {
  return (
    <div className="login-skeleton" role="status" aria-live="polite">
      <AtomoSkeleton forma="block" width={96} height={96} />
      <AtomoSkeleton width="55%" height={18} />
      <div className="login-skeleton-fields">
        <AtomoSkeleton forma="block" width="100%" height={46} />
        <AtomoSkeleton forma="block" width="100%" height={46} />
      </div>
      <AtomoSkeleton forma="block" width="100%" height={44} />
      <p className="login-skeleton-message">{message}</p>
    </div>
  );
}

export default LoginSkeleton;
