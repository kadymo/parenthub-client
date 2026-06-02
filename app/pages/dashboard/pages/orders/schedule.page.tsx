import React from 'react';
import { Link, useParams } from 'react-router';
import { FiCalendar, FiCheckCircle, FiArrowLeft } from 'react-icons/fi';

const SchedulePage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();

  return (
    <div className="max-w-xl mx-auto px-4 py-10 text-center">
      <Link
        to="/dashboard/orders"
        className="inline-flex items-center gap-2 text-surface-400 hover:text-white mb-8 text-sm font-semibold"
      >
        <FiArrowLeft />
        Meus pedidos
      </Link>

      <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
        <FiCheckCircle className="text-green-400" size={32} />
      </div>

      <h1 className="text-3xl font-black text-white mb-2">
        PAGAMENTO <span className="text-primary">CONFIRMADO</span>
      </h1>
      <p className="text-surface-400 mb-8">
        O vendedor foi notificado. O agendamento do serviço estará disponível em
        breve.
      </p>

      <div className="bg-white/5 rounded-3xl border border-white/10 p-8 mb-6">
        <FiCalendar className="text-primary mx-auto mb-4" size={40} />
        <p className="text-white font-semibold mb-2">
          Próximo passo: agendamento
        </p>
        <p className="text-sm text-surface-400">
          Pedido{' '}
          <span className="text-primary font-mono text-xs">{orderId}</span>
        </p>
      </div>

      <Link
        to="/dashboard/orders"
        className="inline-block px-6 py-3 rounded-xl bg-primary text-secondary font-bold"
      >
        Voltar aos pedidos
      </Link>
    </div>
  );
};

export default SchedulePage;
