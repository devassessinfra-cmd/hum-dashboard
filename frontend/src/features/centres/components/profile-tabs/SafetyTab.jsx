import React from 'react';
import { Eye } from 'lucide-react';

const formatYesNo = (v) => (v === true ? 'Yes' : v === false ? 'No' : '—');
const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');

export function SafetyTab({ inf = {}, docs = [], mediaAssets = [], setPreviewDocUrl }) {
  const fireNocDoc = (docs || []).find((d) =>
    String(d.documentType || '').toLowerCase().includes('fire_noc')
  );
  const safetyMedia = (mediaAssets || []).filter((a) =>
    /fire|safety/i.test(a.fieldKey || '') || /SAFETY/i.test(a.entityId || '')
  );

  const extinguishersCount = inf.noOfFireExtinguishers ?? inf.fireExtinguishersCount;
  const firstAid = inf.firstAidKit ?? inf.firstAidAvailable;
  const emergencyExit = inf.fireEmergencyAccessible ?? inf.emergencyExitAvailable ?? inf.emergencyExitsMarked;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Fire Safety & Certifications
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>Fire NOC Certificate:</span> <strong>{fireNocDoc ? `Uploaded (${fireNocDoc.fileName})` : formatYesNo(inf.fireNocAvailable)}</strong></div>
            <div><span style={{ color: '#64748b' }}>Fire Safety Clearance Date:</span> {formatDate(inf.fireSafetyClearanceDate)}</div>
            <div><span style={{ color: '#64748b' }}>Fire Extinguishers Count:</span> <strong>{extinguishersCount ?? '—'}</strong></div>
            <div><span style={{ color: '#64748b' }}>Extinguisher Refill / Expiry Date:</span> {formatDate(inf.fireExtinguisherRefillDate || inf.fireExtinguisherExpiryDate)}</div>
            <div><span style={{ color: '#64748b' }}>Emergency Exit Accessible:</span> {formatYesNo(emergencyExit)}</div>
            <div><span style={{ color: '#64748b' }}>Emergency Exit Signage Available:</span> {formatYesNo(inf.emergencyExitSignage)}</div>
            <div><span style={{ color: '#64748b' }}>Fire Smoke Alarms:</span> {formatYesNo(inf.smokeAlarmsAvailable)}</div>
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Medical & Perimeter Security
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>First Aid Kit Available:</span> <strong>{formatYesNo(firstAid)}</strong></div>
            <div><span style={{ color: '#64748b' }}>Medical Facility Within Campus:</span> {formatYesNo(inf.medicalFacilityNearby)}</div>
            {inf.nearestMedicalFacilityName && (
              <div><span style={{ color: '#64748b' }}>Nearest Medical Facility:</span> {inf.nearestMedicalFacilityName}</div>
            )}
            {inf.nearestHospitalDistanceKm !== null && inf.nearestHospitalDistanceKm !== undefined && (
              <div><span style={{ color: '#64748b' }}>Nearest Hospital Distance:</span> {inf.nearestHospitalDistanceKm} KM</div>
            )}
            <div><span style={{ color: '#64748b' }}>Doctor on Call:</span> {formatYesNo(inf.doctorOnCall)}</div>
            {inf.ambulanceContactNumber && (
              <div><span style={{ color: '#64748b' }}>Ambulance Contact:</span> {inf.ambulanceContactNumber}</div>
            )}
            <div><span style={{ color: '#64748b' }}>Security Guards Deployed:</span> {inf.securityGuardsAvailable ? `Yes${inf.noOfSecurityGuards ? ` (${inf.noOfSecurityGuards} guards)` : ''}` : formatYesNo(inf.securityGuardsAvailable)}</div>
            <div><span style={{ color: '#64748b' }}>Boundary Wall Enclosed:</span> {formatYesNo(inf.boundaryWall)}</div>
            <div><span style={{ color: '#64748b' }}>Metal Detectors / Frisking Area:</span> {formatYesNo(inf.friskingArea)}</div>
          </div>
        </div>
      </div>

      {(fireNocDoc || safetyMedia.length > 0) && (
        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.9375rem', fontWeight: 700, color: '#1e40af' }}>
            Fire Safety Proofs & Media
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {fireNocDoc && setPreviewDocUrl && (
              <button
                type="button"
                className="btn btn-xs btn-secondary"
                onClick={() =>
                  setPreviewDocUrl({
                    docId: fireNocDoc.id,
                    fileUrl: fireNocDoc.fileUrl,
                    fileName: fireNocDoc.fileName,
                    mimeType: fireNocDoc.mimeType,
                    title: 'Fire NOC Certificate',
                  })
                }
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Eye size={12} /> Fire NOC ({fireNocDoc.fileName})
              </button>
            )}
            {safetyMedia.map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="btn btn-xs btn-secondary"
                onClick={() =>
                  setPreviewDocUrl?.({
                    assetId: asset.id,
                    fileUrl: asset.fileUrl,
                    fileName: asset.fileName,
                    mimeType: asset.mimeType,
                    title: asset.fieldKey || asset.fileName,
                  })
                }
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Eye size={12} /> {asset.fileName || asset.fieldKey}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
