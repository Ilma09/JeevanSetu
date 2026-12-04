
import React, { useEffect, useMemo, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

import {
  MapPinned,
  Search,
  Phone,
  Navigation,
  Building2,
  RefreshCw,
  MapPin,
} from 'lucide-react'

import SectionHeader from '../components/common/SectionHeader.jsx'
import { apiRequest } from '../lib/api.js'

const INDIA_CENTER = [30.0668, 79.0193]

function hasCoordinates(facility) {
  return (
    facility.latitude !== null &&
    facility.latitude !== undefined &&
    facility.longitude !== null &&
    facility.longitude !== undefined &&
    Number.isFinite(Number(facility.latitude)) &&
    Number.isFinite(Number(facility.longitude))
  )
}

export default function NearbyCare() {
  const [facilities, setFacilities] = useState([])
  const [districts, setDistricts] = useState([])
  const [search, setSearch] = useState('')
  const [district, setDistrict] = useState('All')
  const [ownership, setOwnership] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadFacilities() {
    setLoading(true)
    setError('')

    try {
      const firstPage = await apiRequest(
        '/healthcare/facilities?state=Uttarakhand&page=1&limit=100'
      )

      let allFacilities = firstPage.facilities || []
      const totalPages = firstPage.pagination?.totalPages || 1

      for (let page = 2; page <= totalPages; page++) {
        const result = await apiRequest(
          `/healthcare/facilities?state=Uttarakhand&page=${page}&limit=100`
        )

        allFacilities = [
          ...allFacilities,
          ...(result.facilities || []),
        ]
      }

      const districtResult = await apiRequest(
        '/healthcare/districts?state=Uttarakhand'
      )

      setFacilities(allFacilities)
      setDistricts(districtResult.districts || [])
    } catch (err) {
      setError(err.message || 'Unable to load healthcare facilities.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFacilities()
  }, [])

  const results = useMemo(() => {
    return facilities.filter((facility) => {
      const query = search.trim().toLowerCase()

      const matchesSearch =
        !query ||
        [
          facility.name,
          facility.district,
          facility.address,
          facility.pincode,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          )

      const matchesDistrict =
        district === 'All' || facility.district === district

      const matchesOwnership =
        ownership === 'All' || facility.ownership === ownership

      return matchesSearch && matchesDistrict && matchesOwnership
    })
  }, [facilities, search, district, ownership])

  const mappedFacilities = results.filter(hasCoordinates)

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeader
        title="Nearby Healthcare"
        subtitle="Explore hospitals and healthcare facilities across Uttarakhand"
        action={
          <button
            onClick={loadFacilities}
            className="btn-secondary flex items-center gap-2 text-xs"
            disabled={loading}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        }
      />

      {/* Statistics */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs text-ink/50">Total facilities</p>
          <p className="mt-1 text-2xl font-bold text-ink">
            {facilities.length}
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs text-ink/50">Matching results</p>
          <p className="mt-1 text-2xl font-bold text-ink">
            {results.length}
          </p>
        </div>

        <div className="card p-4">
          <p className="text-xs text-ink/50">Mapped facilities</p>
          <p className="mt-1 text-2xl font-bold text-ink">
            {mappedFacilities.length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-5 grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hospital, area or PIN code"
            className="w-full rounded-lg border border-teal-100 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500"
          />
        </div>

        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="rounded-lg border border-teal-100 bg-white px-3 py-2.5 text-sm"
        >
          <option value="All">All districts</option>

          {districts.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={ownership}
          onChange={(e) => setOwnership(e.target.value)}
          className="rounded-lg border border-teal-100 bg-white px-3 py-2.5 text-sm"
        >
          <option value="All">All ownership types</option>
          <option value="GOVERNMENT">Government</option>
          <option value="PRIVATE">Private</option>
          <option value="UNKNOWN">Not specified</option>
        </select>
      </div>

      {error && (
        <div className="card mb-5 border border-red-200 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* OpenStreetMap - always visible */}
      <div className="card mb-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-teal-50 p-4">
          <div>
            <h3 className="font-semibold text-ink">
              Healthcare map
            </h3>

            <p className="text-xs text-ink/50">
              OpenStreetMap - Uttarakhand
            </p>
          </div>

          <MapPinned size={20} className="text-teal-600" />
        </div>

        <MapContainer
          center={INDIA_CENTER}
          zoom={8}
          scrollWheelZoom={true}
          style={{
            height: '450px',
            width: '100%',
            zIndex: 0,
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          {mappedFacilities.map((facility) => (
            <CircleMarker
              key={facility.id}
              center={[
                Number(facility.latitude),
                Number(facility.longitude),
              ]}
              radius={8}
              pathOptions={{
                color: '#0f766e',
                fillColor: '#14b8a6',
                fillOpacity: 0.85,
              }}
            >
              <Popup>
                <strong>{facility.name}</strong>
                <br />
                {facility.facilityType || 'Healthcare facility'}
                <br />
                {facility.district}
                <br />
                {facility.address || 'Address not available'}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        <div className="border-t border-teal-50 p-4">
          {mappedFacilities.length > 0 ? (
            <p className="text-xs text-teal-700">
              {mappedFacilities.length} facilities displayed on the map.
            </p>
          ) : (
            <div className="flex items-start gap-2 text-xs text-amber-700">
              <MapPin size={16} className="mt-0.5 shrink-0" />
              <p>
                The map is working, but facility coordinates are not
                available yet. We will add hospital locations using
                OpenStreetMap data in the next step.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Facility list */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-ink">
          Healthcare facilities
        </h3>

        <span className="text-xs text-ink/50">
          {results.length} results
        </span>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm text-ink/60">
          Loading healthcare facilities...
        </div>
      ) : results.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink/60">
          No facilities match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {results.map((facility) => (
            <div key={facility.id} className="card p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-teal-50 p-3">
                  <Building2 size={20} className="text-teal-600" />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-ink">
                    {facility.name}
                  </h4>

                  <p className="mt-1 text-xs text-ink/50">
                    {(facility.facilityType || 'Facility').replaceAll('_', ' ')}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-ink/60">
                <p>
                  <MapPin size={13} className="mr-1 inline text-teal-600" />
                  {facility.district}, Uttarakhand
                </p>

                {facility.address && (
                  <p>{facility.address}</p>
                )}

                {facility.pincode && (
                  <p>PIN code: {facility.pincode}</p>
                )}

                <p>
                  Ownership: {(facility.ownership || 'UNKNOWN').replaceAll('_', ' ')}
                </p>

                <p>
                  {hasCoordinates(facility)
                    ? 'Location available'
                    : 'Map location not available'}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {hasCoordinates(facility) && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${facility.latitude}&mlon=${facility.longitude}#map=16/${facility.latitude}/${facility.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary flex flex-1 items-center justify-center gap-2 text-xs"
                  >
                    <Navigation size={14} />
                    Directions / Map
                  </a>
                )}

                {facility.phone && (
                  <a
                    href={`tel:${facility.phone}`}
                    className="btn-secondary flex flex-1 items-center justify-center gap-2 text-xs"
                  >
                    <Phone size={14} />
                    Call
                  </a>
                )}
              </div>

              <p className="mt-3 border-t border-teal-50 pt-3 text-[10px] text-ink/40">
                Source: {facility.sourceName}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
