import React from 'react';
import { Save } from 'lucide-react';

export function BasicTab({
  centre,
  capacity,
  inf,
  isEditing,
  setIsEditing,
  editForm,
  setEditForm,
  handleSaveEdit,
  savingEdit,
}) {
  return (
    <>
      {/* 1. Basic Information Tab - Edit Mode */}
      {isEditing && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#1e40af' }}>
              Edit Centre Information (Authorized Admin / Operations)
            </h4>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => setIsEditing(false)}
                disabled={savingEdit}
              >
                Cancel
              </button>
              <button
                className="btn btn-sm btn-primary"
                onClick={handleSaveEdit}
                disabled={savingEdit}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Save size={14} /> {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>Centre Name (As per Document)</label>
              <input
                type="text"
                className="form-control"
                value={editForm.centreName}
                onChange={(e) => setEditForm({ ...editForm, centreName: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>Centre Category</label>
              <select
                className="form-control"
                value={editForm.centreCategory}
                onChange={(e) => setEditForm({ ...editForm, centreCategory: e.target.value })}
              >
                {['College', 'School', 'University', 'Government Institution', 'Private Educational Institution', 'Dedicated Examination Centre', 'Other'].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>Organization Type</label>
              <select
                className="form-control"
                value={editForm.organizationType}
                onChange={(e) => setEditForm({ ...editForm, organizationType: e.target.value })}
              >
                {['Trust', 'Society', 'Partnership', 'Company', 'Individual', 'Other'].map((org) => (
                  <option key={org} value={org}>{org}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>State</label>
              <input
                type="text"
                className="form-control"
                value={editForm.stateName}
                onChange={(e) => setEditForm({ ...editForm, stateName: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>City</label>
              <input
                type="text"
                className="form-control"
                value={editForm.cityName}
                onChange={(e) => setEditForm({ ...editForm, cityName: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>PIN Code</label>
              <input
                type="text"
                className="form-control"
                value={editForm.pincode}
                maxLength={6}
                onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.8125rem' }}>Full Centre Address</label>
              <textarea
                className="form-control"
                rows={2}
                value={editForm.centreAddress}
                onChange={(e) => setEditForm({ ...editForm, centreAddress: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {/* 1. Basic Information Tab - View Mode */}
      {!isEditing && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          <div className="card" style={{ padding: 16 }}>
            <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
              Venue Identification & Location
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
              <div><span style={{ color: '#64748b' }}>Category:</span> <strong>{centre.centreCategory || '—'}</strong>{centre.customCentreCategory ? ` (${centre.customCentreCategory})` : ''}</div>
              <div><span style={{ color: '#64748b' }}>Region:</span> <strong>{centre.regionId || '—'}</strong></div>
              <div><span style={{ color: '#64748b' }}>Full Address:</span> <div>{centre.centreAddress || '—'}</div></div>
              <div>
                <span style={{ color: '#64748b' }}>Jurisdiction:</span>{' '}
                <strong>
                  {[centre.cityName, centre.district, centre.stateName].filter(Boolean).join(', ') || '—'}
                  {centre.pincode ? ` (PIN: ${centre.pincode})` : ''}
                </strong>
              </div>
              <div><span style={{ color: '#64748b' }}>Taluka:</span> <strong>{centre.taluka || '—'}</strong></div>
              <div><span style={{ color: '#64748b' }}>Edu Code:</span> {centre.eduCode || '—'}</div>
              <div><span style={{ color: '#64748b' }}>TC Code:</span> {centre.tcCode || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Venue Classification:</span> {centre.venueStatus || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Legal Entity / Organization Type:</span> {centre.organizationType || '—'}</div>
              <div>
                <span style={{ color: '#64748b' }}>Google Map Link:</span>{' '}
                {centre.googleMapLink ? (
                  <a href={centre.googleMapLink} target="_blank" rel="noreferrer" style={{ color: '#2563eb', wordBreak: 'break-all' }}>
                    Open Map
                  </a>
                ) : '—'}
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 16 }}>
            <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
              Capacity & Prior Experience
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
              <div><span style={{ color: '#64748b' }}>Actual Nodes:</span> <strong style={{ fontSize: '1rem', color: '#1e40af' }}>{capacity.totalSystems ?? centre.actualNodes ?? centre.totalNodes ?? '—'}</strong></div>
              <div><span style={{ color: '#64748b' }}>Exam Nodes:</span> <strong style={{ fontSize: '1rem', color: '#0d9488' }}>{capacity.examNodes ?? centre.examNodes ?? centre.totalNodes ?? '—'}</strong></div>
              <div><span style={{ color: '#64748b' }}>Registration Desks:</span> {capacity.regDeskCount ?? '—'}</div>
              <div><span style={{ color: '#64748b' }}>Server Units:</span> {capacity.serverCount ?? '—'}</div>
              <div>
                <span style={{ color: '#64748b' }}>Previous CBT Exam Conducted?</span>{' '}
                <strong>{centre.previousExamConducted === true ? 'Yes' : centre.previousExamConducted === false ? 'No' : '—'}</strong>
              </div>
              {centre.previousEduExam && (
                <div><span style={{ color: '#64748b' }}>Prior Exam Details:</span> <div>{centre.previousEduExam}</div></div>
              )}
              {centre.previousExamName && (
                <div><span style={{ color: '#64748b' }}>Previous Exam Name:</span> {centre.previousExamName}</div>
              )}
              {centre.previousExamDate && (
                <div><span style={{ color: '#64748b' }}>Previous Exam Date:</span> {new Date(centre.previousExamDate).toLocaleDateString()}</div>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: 16 }}>
            <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
              Official Contact, Transit & Amenities
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
              <div><span style={{ color: '#64748b' }}>Centre Official Email:</span> {centre.centreOfficialEmail || centre.officialEmail || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Alternative Email:</span> {centre.alternativeEmail || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Centre Official Mobile:</span> {centre.centreOfficialMobile || centre.officialMobile || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Centre WhatsApp Mobile:</span> {centre.centreWhatsappMobile || centre.whatsappMobile || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Centre Alternate Mobile:</span> {centre.centreAlternateMobile || centre.alternateMobile || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Centre Phone Number with STD:</span> {centre.centrePhoneNumberWithStdCode || centre.phoneStd || centre.landlineStd || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Nearby Bus Stand:</span> {centre.busStandDistanceKm !== null && centre.busStandDistanceKm !== undefined ? `${centre.busStandDistanceKm} KM${centre.busStandName ? ` (${centre.busStandName})` : ''}` : (centre.busStandName || (inf.busStandNearby ? `Yes (${inf.busStandName || 'Nearby'})` : '—'))}</div>
              <div><span style={{ color: '#64748b' }}>Nearby Railway Station:</span> {centre.railwayStationDistanceKm !== null && centre.railwayStationDistanceKm !== undefined ? `${centre.railwayStationDistanceKm} KM${centre.railwayStationName ? ` (${centre.railwayStationName})` : ''}` : (centre.railwayStationName || '—')}</div>
              <div><span style={{ color: '#64748b' }}>Distance from Main Road:</span> {centre.mainRoadDistanceKm !== null && centre.mainRoadDistanceKm !== undefined ? `${centre.mainRoadDistanceKm} KM` : (inf.distanceFromMainRoad !== null && inf.distanceFromMainRoad !== undefined ? `${inf.distanceFromMainRoad} KM` : '—')}</div>
              <div><span style={{ color: '#64748b' }}>Approach Sign Boards:</span> {centre.signBoardsAvailable === true ? 'Yes' : centre.signBoardsAvailable === false ? 'No' : '—'}</div>
              <div><span style={{ color: '#64748b' }}>Hotels Nearby:</span> {centre.hotelsNearby === true ? `Yes${centre.nearestHotelDistanceKm ? ` (${centre.nearestHotelDistanceKm} KM)` : ''}` : centre.hotelsNearby === false ? 'No' : '—'}</div>
              <div><span style={{ color: '#64748b' }}>Canteen Available:</span> {centre.canteenAvailable === true ? 'Yes' : centre.canteenAvailable === false ? 'No' : '—'}</div>
              <div><span style={{ color: '#64748b' }}>Food Arrangement (Staff / Testing / Mock):</span> {[centre.canteenFoodForStaff && 'Staff', centre.foodForTestingDays && 'Testing Days', centre.foodForMockDays && 'Mock Days'].filter(Boolean).join(', ') || '—'}</div>
              {centre.outsideFoodPossible !== null && centre.outsideFoodPossible !== undefined && (
                <div><span style={{ color: '#64748b' }}>Outside Food Possible:</span> {centre.outsideFoodPossible ? `Yes${centre.outsideFoodDetails ? ` (${centre.outsideFoodDetails})` : ''}` : 'No'}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
