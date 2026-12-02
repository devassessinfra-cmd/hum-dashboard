import React from 'react';
import { Eye, Building2, Layers, Monitor } from 'lucide-react';

const formatYesNo = (v) => (v === true ? 'Yes' : v === false ? 'No' : '—');

export function BuildingTab({ inf = {}, buildings = [], mediaAssets = [], setPreviewDocUrl }) {
  const buildingMedia = (mediaAssets || []).filter(
    (a) =>
      ['CENTRE', 'BUILDING', 'FLOOR', 'LAB'].includes(String(a.entityType || '').toUpperCase()) &&
      !/fire|safety/i.test(a.fieldKey || '')
  );

  const openAssetPreview = (asset) => {
    if (!setPreviewDocUrl || !asset) return;
    setPreviewDocUrl({
      assetId: asset.id,
      fileUrl: asset.fileUrl,
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      title: asset.fieldKey || asset.fileName,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Building, Gates & PWD Accessibility
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>Number of Floors:</span> <strong>{inf.noOfFloors ?? '—'}</strong></div>
            <div><span style={{ color: '#64748b' }}>Building Structure:</span> {inf.buildingType || '—'}{inf.specifiedBuildingType ? ` (${inf.specifiedBuildingType})` : ''}</div>
            <div><span style={{ color: '#64748b' }}>Passenger Lifts:</span> {inf.noOfLifts ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Entry Gates:</span> {inf.noOfEntryGates ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Exit Gates:</span> {inf.noOfExitGates ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Separate Entry/Exit:</span> {formatYesNo(inf.separateEntryExit)}</div>
            <div><span style={{ color: '#64748b' }}>Building Wing / Details:</span> {inf.buildingNameWing || '—'}</div>
            <div><span style={{ color: '#64748b' }}>Suitable for PWD Candidates:</span> <strong>{formatYesNo(inf.suitablePwd)}</strong></div>
            <div><span style={{ color: '#64748b' }}>Elevator / Wheelchair:</span> {formatYesNo(inf.elevatorAvailable)} / {formatYesNo(inf.wheelchairAvailable)}</div>
            <div><span style={{ color: '#64748b' }}>Ramp / Railing Support:</span> {formatYesNo(inf.rampFacility)} / {formatYesNo(inf.railingSupport)}</div>
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Sanitation & CCTV Surveillance
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>Washrooms on Each Floor:</span> {inf.washroomsEachFloor ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Male Washrooms (per floor):</span> {inf.maleWashroomsEachFloor ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Female Washrooms (per floor):</span> {inf.femaleWashroomsEachFloor ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Active CCTV Cameras:</span> <strong>{inf.noOfCctvCameras ?? '—'}</strong></div>
            <div><span style={{ color: '#64748b' }}>CCTV Lobby Coverage:</span> {formatYesNo(inf.cctvLobby)}</div>
            <div><span style={{ color: '#64748b' }}>Drinking Water Area:</span> {formatYesNo(inf.drinkingWater)}{inf.drinkingWaterArea ? ` (${inf.drinkingWaterArea})` : ''}</div>
            <div><span style={{ color: '#64748b' }}>AC in Examination Labs:</span> {formatYesNo(inf.acAvailable)}</div>
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Server Room & Amenities
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>Dedicated Server Room:</span> <strong>{formatYesNo(inf.serverRoomAvailable)}</strong></div>
            <div><span style={{ color: '#64748b' }}>AC in Server Room:</span> {formatYesNo(inf.acInServerRoom)}</div>
            <div><span style={{ color: '#64748b' }}>UPS / Power Points:</span> {formatYesNo(inf.serverRoomUpsNetwork)}</div>
            <div><span style={{ color: '#64748b' }}>Access-Controlled Room:</span> {formatYesNo(inf.dedicatedServerRoom)}</div>
            <div><span style={{ color: '#64748b' }}>Server Room CCTV:</span> {formatYesNo(inf.serverRoomCctvAvailable)}{inf.serverRoomCctvCount ? ` (${inf.serverRoomCctvCount} cameras)` : ''}</div>
            <div><span style={{ color: '#64748b' }}>Locker / Baggage Facility:</span> {formatYesNo(inf.lockerFacility)}</div>
            <div><span style={{ color: '#64748b' }}>Reception & Waiting Area:</span> {formatYesNo(inf.receptionArea)} / {formatYesNo(inf.waitingArea)}</div>
          </div>
        </div>
      </div>

      {/* Nested Buildings -> Floors -> Labs Hierarchy */}
      <div className="card" style={{ padding: 16 }}>
        <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem', fontWeight: 700, color: '#1e40af', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building2 size={16} /> Buildings, Floors & Examination Labs ({buildings.length})
        </h4>
        {buildings.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>No buildings or labs added yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {buildings.map((b, bIdx) => (
              <div key={b.id || bIdx} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#f8fafc' }}>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', marginBottom: 6 }}>
                  Building {b.buildingOrder || bIdx + 1}: {b.buildingName || 'Unnamed Building'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 10 }}>
                  <span>Floors: <strong>{b.noOfFloors ?? (b.floors?.length || 0)}</strong></span>
                  <span>Entry Gates: <strong>{b.entryGateCount ?? '—'}</strong></span>
                  <span>Exit Gates: <strong>{b.exitGateCount ?? '—'}</strong></span>
                  <span>Lifts: <strong>{b.liftAvailable ? `Yes (${b.liftCount ?? 0})` : formatYesNo(b.liftAvailable)}</strong></span>
                  <span>Reception: <strong>{formatYesNo(b.receptionPresent)}</strong></span>
                </div>

                {(b.floors || []).length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {b.floors.map((f, fIdx) => (
                      <div key={f.id || fIdx} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: 10, background: '#ffffff' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#1e40af', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                          <Layers size={14} /> {f.floorName || `Floor ${f.floorOrder || fIdx + 1}`}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                          <span>Labs: <strong>{f.noOfLabs ?? (f.labs?.length || 0)}</strong></span>
                          <span>Washrooms: <strong>{f.totalWashrooms ?? '—'}</strong> (M: {f.maleWashrooms ?? '—'} / F: {f.femaleWashrooms ?? '—'})</span>
                          <span>AC: <strong>{formatYesNo(f.acAvailable)}</strong></span>
                          <span>CCTV: <strong>{formatYesNo(f.cctvCoverage)}</strong></span>
                          <span>PWD Accessible: <strong>{formatYesNo(f.pwdAccessible)}</strong></span>
                        </div>

                        {(f.labs || []).length > 0 && (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8 }}>
                            {f.labs.map((l, lIdx) => (
                              <div key={l.id || lIdx} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: 8, background: '#f8fafc', fontSize: '0.78rem' }}>
                                <div style={{ fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                                  <Monitor size={13} /> {l.labName || `Lab ${l.labOrder || lIdx + 1}`} {l.labType ? `(${l.labType})` : ''}
                                </div>
                                <div style={{ color: '#475569', display: 'flex', flexDirection: 'column', gap: 2 }}>
                                  <span>Systems: <strong>{l.totalSystems ?? '—'}</strong> | Buffer: <strong>{l.bufferSystems ?? '—'}</strong></span>
                                  <span>OS / RAM / Processor: {l.operatingSystem || '—'} / {l.ramGb ? `${l.ramGb} GB` : '—'} / {l.processor || '—'}</span>
                                  <span>Internet: {formatYesNo(l.internetAvailable)} | UPS: {formatYesNo(l.upsAvailable)} | CCTV: {formatYesNo(l.cctvAvailable)}</span>
                                  <span>Seating: {l.seatingType || '—'} | Partition: {l.partitionType || '—'}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Building / PWD / Server Room / Lab Photos */}
      {buildingMedia.length > 0 && (
        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem', fontWeight: 700, color: '#1e40af' }}>
            Uploaded Infrastructure & Accessibility Media ({buildingMedia.length})
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {buildingMedia.map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="btn btn-xs btn-secondary"
                onClick={() => openAssetPreview(asset)}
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
