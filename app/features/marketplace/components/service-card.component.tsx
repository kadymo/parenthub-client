import { useTranslation } from 'react-i18next';
import { FiMapPin, FiMonitor } from 'react-icons/fi';
import type { ListingResponse } from '@/services/listing/listing.service';
import { formatUsername } from '@/utils/format-username';

import { Link } from 'react-router';

interface ServiceCardProps {
  listing: ListingResponse;
}

export function ServiceCard({ listing }: ServiceCardProps) {
  const { t } = useTranslation();

  return (
    <Link
      to={`/marketplace/${listing.id}`}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden group hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 flex flex-col h-full"
    >
      {/* Header Image/Pattern */}
      <div className="h-32 bg-surface-900 relative overflow-hidden">
        {listing.imageUrls && listing.imageUrls.length > 0 ? (
          <img
            src={listing.imageUrls[0]}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-40"
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--color-primary)_0%,_transparent_70%)] opacity-20" />
        )}
        <div className="absolute top-4 right-4 z-10">
          <span className="px-3 py-1 bg-surface-950/80 backdrop-blur-md rounded-full text-xs font-bold text-primary border border-primary/20">
            {listing.categoryName}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 pt-0 -mt-10 relative z-10">
        {/* Seller Info */}
        <div className="flex items-end gap-3 mb-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-4 border-secondary bg-surface-800 shadow-xl">
            {listing.sellerPicture ? (
              <img
                src={listing.sellerPicture}
                alt={listing.sellerName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold text-xl">
                {(formatUsername(listing.sellerName) || '?').charAt(0)}
              </div>
            )}
          </div>
          <div className="pb-1">
            <h4 className="font-bold text-white leading-tight">
              {formatUsername(listing.sellerName)}
            </h4>
            <div className="flex items-center gap-1 text-xs text-warning">
              <span className="font-medium text-surface-500">Novo Mentor</span>
            </div>
          </div>
        </div>

        {/* Listing Info */}
        <h3 className="text-lg font-bold text-white mb-2 line-clamp-1 group-hover:text-primary transition-colors">
          {listing.title}
        </h3>
        <p className="text-surface-400 text-sm mb-6 line-clamp-2 leading-relaxed">
          {listing.description}
        </p>

        {/* Footer info */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4 text-surface-500 text-xs">
            {listing.modality === 'ONLINE' ? (
              <div className="flex items-center gap-1">
                <FiMonitor />
                <span>{t('marketplace.listing.online')}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <FiMapPin />
                <span>Presencial</span>
              </div>
            )}
          </div>
          <div className="text-right flex flex-col items-end justify-center">
            <p className="text-primary font-black text-lg leading-none">
              R$ {listing.price.toFixed(2)}
            </p>
            <span className="text-[10px] text-surface-400 font-bold uppercase tracking-wider mt-1">
              {listing.pricingModel === 'HOURLY' ? '/HORA' : 'FIXO'}
            </span>
          </div>
        </div>

        {/* Action Button (Visual only, Link handles navigation) */}
        <div className="w-full py-3 bg-white/5 group-hover:bg-primary group-hover:text-secondary rounded-xl font-bold text-white text-center transition-all duration-300 border border-white/10 group-hover:border-primary active:scale-95">
          {t('marketplace.listing.hire')}
        </div>
      </div>
    </Link>
  );
}
