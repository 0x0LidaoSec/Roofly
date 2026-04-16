import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Search, Eye, Pencil, Trash2, Users, Phone } from 'lucide-react'
import { useTenants, useDeleteTenant } from '../../../hooks/useTenants'

export default function TenantsPage() {
  const { t } = useTranslation()
  const { data: tenants = [], isLoading } = useTenants()
  const deleteTenant = useDeleteTenant()
  const [search, setSearch] = useState('')

  const filtered = tenants.filter((tn) =>
    `${tn.firstName} ${tn.lastName} ${tn.phone}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('tenant.title')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('ownerPages.tenantsCount', { count: tenants.length })}</p>
        </div>
        <Link to="/tenants/new" className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" /> {t('common.add')}
        </Link>
      </div>

      <div className="dash-actions relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('ownerPages.searchTenant')}
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Users className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{search ? t('ownerPages.noResults') : t('ownerPages.noTenants')}</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">{search ? t('ownerPages.tryOtherTerm') : t('ownerPages.addFirstTenant')}</p>
          {!search && (
            <Link to="/tenants/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl hover:bg-[#162d4a]">
              <Plus className="w-4 h-4" /> {t('ownerPages.addTenant')}
            </Link>
          )}
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm hidden md:table">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('ownerPages.nameCol')}</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('ownerPages.phoneCol')}</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('ownerPages.activeLeaseCol')}</th>
                <th className="px-5 py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('ownerPages.actionsCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((tn) => {
                const activeLease = tn.leases?.[0]
                return (
                  <tr key={tn.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {tn.firstName[0]}{tn.lastName[0]}
                        </div>
                        <p className="font-medium text-gray-900">{tn.firstName} {tn.lastName}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{tn.phone}</td>
                    <td className="px-5 py-3.5">
                      {activeLease ? (
                        <span className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full font-medium border border-blue-100">{activeLease.property?.name}</span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link to={`/tenants/${tn.id}`} className="p-2 rounded-lg text-gray-400 hover:text-[#1E3A5F] hover:bg-[#1E3A5F]/5 transition-colors"><Eye className="w-4 h-4" /></Link>
                        <Link to={`/tenants/${tn.id}/edit`} className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"><Pencil className="w-4 h-4" /></Link>
                        <button onClick={() => { if (confirm(t('ownerPages.confirmDeleteTenant'))) deleteTenant.mutate(tn.id) }} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="md:hidden divide-y divide-gray-50">
            {filtered.map((tn) => {
              const activeLease = tn.leases?.[0]
              return (
                <Link key={tn.id} to={`/tenants/${tn.id}`} className="flex items-center gap-3 p-4 hover:bg-gray-50/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {tn.firstName[0]}{tn.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm">{tn.firstName} {tn.lastName}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                      <Phone className="w-3 h-3" /> {tn.phone}
                    </div>
                  </div>
                  {activeLease && (
                    <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">{activeLease.property?.name}</span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
