import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link } from 'react-router';
import { ProtectedRoute } from '../../components/common/protected-route/protected-route.component';
import listingService from '../../services/listing/listing.service';
import type { ListingResponse } from '../../services/listing/listing.service';

function DashboardContent() {
  const { getAccessTokenSilently } = useAuth0();
  const [listings, setListings] = useState<ListingResponse[]>([]);
  const [filteredListings, setFilteredListings] = useState<ListingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const token = await getAccessTokenSilently();
        const data = await listingService.getSellerListings(token);
        setListings(data);
        setFilteredListings(data);
      } catch (error) {
        console.error('Failed to fetch listings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, [getAccessTokenSilently]);

  useEffect(() => {
    if (statusFilter === 'ALL') {
      setFilteredListings(listings);
    } else {
      setFilteredListings(listings.filter(l => l.status === statusFilter));
    }
  }, [statusFilter, listings]);

  return (
    <div className="min-h-screen flex flex-col bg-[#1b1b1b] text-white">
      <header className="w-full border-b border-[#808080]/10 bg-[#1b1b1b]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <img src="/ParentHub.svg" alt="ParentHub Logo" className="h-8 object-contain" />
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="text-sm font-medium text-[#ffa31a] transition-colors">
              Dashboard
            </Link>
            <Link to="/profile" className="text-sm font-medium text-[#808080] hover:text-[#ffa31a] transition-colors">
              Profile
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 mt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#ffa31a]">Dashboard</h1>
            <p className="text-gray-400 mt-1">Gerencie seus anúncios</p>
          </div>
          <Link
            to="/dashboard/create-listing"
            className="bg-[#ffa31a] text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition-colors"
          >
            Criar novo anúncio
          </Link>
        </div>

        <section className="bg-[#292929]/50 border border-gray-800 rounded-2xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-xl font-semibold text-gray-200">Seus anúncios</h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Filtrar por status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#1b1b1b] border border-gray-700 text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#ffa31a] transition-colors"
              >
                <option value="ALL">Todos os status</option>
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Ativo</option>
                <option value="SOLD">Vendido</option>
                <option value="INACTIVE">Inativo</option>
              </select>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center py-12">
            <p className="text-gray-400 animate-pulse">Carregando seus anúncios...</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-[#292929] border border-dashed border-gray-700 rounded-2xl p-12 text-center">
            <p className="text-gray-400 mb-4">Nenhum anúncio encontrado com este filtro.</p>
            <button
              onClick={() => setStatusFilter('ALL')}
              className="text-[#ffa31a] hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(listing => (
              <div key={listing.id} className="group bg-[#292929] rounded-2xl overflow-hidden shadow-lg border border-gray-800 hover:border-[#ffa31a]/50 transition-all">
                <div className="relative h-48 overflow-hidden">
                  {listing.imageUrls && listing.imageUrls.length > 0 ? (
                    <img src={listing.imageUrls[0]} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                      <span className="text-gray-500">No Image</span>
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${listing.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                      listing.status === 'DRAFT' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                        listing.status === 'SOLD' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                          'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                      }`}>
                      {listing.status}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg truncate flex-1 pr-2">{listing.title}</h3>
                    <span className="text-[#ffa31a] font-bold">${listing.price.toFixed(2)}</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-6 line-clamp-2 min-h-[40px]">{listing.description}</p>

                  <div className="flex gap-2">
                    <Link
                      to={`/dashboard/edit-listing/${listing.id}`}
                      className="flex-1 bg-[#ffa31a] text-black hover:bg-yellow-500 py-2 rounded-lg text-sm font-medium text-center"
                    >
                      Editar detalhes
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <footer className="w-full border-t border-[#808080]/10 mt-12 py-6 text-center text-[#808080] text-sm">
        <p>&copy; {new Date().getFullYear()} ParentHub. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
