import React from 'react';
import { Eye } from 'lucide-react';

const formatYesNo = (v) => (v === true ? 'Yes' : v === false ? 'No' : '—');

export function PowerTab({ inf = {}, capacity = {}, docs = [], mediaAssets = [], setPreviewDocUrl }) {
  const powerMedia = (mediaAssets || []).filter(
    (a) =>
      String(a.entityType || '').toUpperCase() === 'POWER_NETWORK' ||
      /ups|generator|genset|isp|network|electricity/i.test(a.fieldKey || '')
  );

  const networkDiagramDoc = (docs || []).find((d) =>
    String(d.documentType || '').toLowerCase().includes('network_diagram')
  );

  const gensetAvail = inf.gensetAvailable ?? inf.generatorAvailable;
  const gensetCap = inf.gensetCapacityKva ?? inf.generatorCapacityKva;
  const primaryIsp = inf.primaryIspName || inf.primaryIsp || inf.ispName;
  const primaryBw = inf.primaryBandwidthLabel || inf.primaryBandwidthMbps || inf.bandwidthMbps || capacity.networkSpeedMbps;
  const secondaryIspAvail = inf.backupInternet ?? inf.secondaryIspAvailable;
  const secondaryIsp = inf.secondaryIspName || inf.secondaryIsp;
  const secondaryBw = inf.secondaryBandwidthLabel || inf.secondaryBandwidthMbps;
  const adminsList = Array.isArray(inf.networkAdmins) ? inf.networkAdmins : [];
  const spareItems = Array.isArray(inf.extraHardwareItems) ? inf.extraHardwareItems : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Electricity & Power Backup Resilience
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>Electricity Connection Available?</span> <strong>{formatYesNo(inf.electricityConnectionAvailable)}</strong></div>
            <div><span style={{ color: '#64748b' }}>Connection Type:</span> {inf.connectionType || '—'}{inf.specifiedConnectionType ? ` (${inf.specifiedConnectionType})` : ''}</div>
            <div><span style={{ color: '#64748b' }}>Electricity Provider:</span> {inf.electricityProvider || '—'}</div>
            <div><span style={{ color: '#64748b' }}>Sanctioned Load (KW):</span> {inf.sanctionedLoadKw ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Avg Monthly Consumption (KWH):</span> {inf.avgMonthlyKwh ?? '—'}</div>
            <div><span style={{ color: '#64748b' }}>Electricity Bill Available?</span> {formatYesNo(inf.electricityBillAvailable)}</div>
            <div><span style={{ color: '#64748b' }}>Online UPS Available?</span> <strong>{formatYesNo(inf.upsAvailable)}</strong></div>
            {inf.upsAvailable && (
              <>
                <div><span style={{ color: '#64748b' }}>UPS Capacity (KVA):</span> <strong>{inf.upsCapacityKva ?? capacity.upsCapacityKva ?? '—'}</strong></div>
                <div><span style={{ color: '#64748b' }}>UPS Backup Duration:</span> {inf.upsBackupDurationMins ? `${inf.upsBackupDurationMins} mins` : '—'}</div>
              </>
            )}
            <div><span style={{ color: '#64748b' }}>Generator (DG Set) Available?</span> <strong>{formatYesNo(gensetAvail)}</strong></div>
            {gensetAvail && (
              <div><span style={{ color: '#64748b' }}>DG Set Capacity (KVA):</span> <strong>{gensetCap ?? '—'}</strong></div>
            )}
            <div><span style={{ color: '#64748b' }}>Backup Genset Available?</span> {formatYesNo(inf.backupGensetAvailable)}{inf.backupGensetCapacityKva ? ` (${inf.backupGensetCapacityKva} KVA)` : ''}</div>
            <div><span style={{ color: '#64748b' }}>Power Backup Sufficient?</span> {formatYesNo(inf.powerBackupSufficient)}</div>
            <div><span style={{ color: '#64748b' }}>Electrician Available Onsite?</span> {formatYesNo(inf.electricianAvailableOnsite)}</div>
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '0.9375rem', fontWeight: 600, color: '#1e40af' }}>
            Network & Internet Topology
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
            <div><span style={{ color: '#64748b' }}>Network Administrators Count:</span> {inf.networkAdminsCount ?? '—'}</div>
            {adminsList.length > 0 && (
              <div>
                <span style={{ color: '#64748b' }}>Network Admin(s):</span>{' '}
                {adminsList.map((a, idx) => `#${idx + 1} ${a.name || '—'} (${a.contactNumber || '—'})`).join(', ')}
              </div>
            )}
            <div><span style={{ color: '#64748b' }}>1 Gbps Core Switch Available?</span> {formatYesNo(inf.coreSwitch1Gbps)}</div>
            <div><span style={{ color: '#64748b' }}>Primary Internet Available?</span> <strong>{formatYesNo(inf.primaryInternet ?? inf.dedicatedInternetLine)}</strong></div>
            <div><span style={{ color: '#64748b' }}>Primary ISP:</span> {primaryIsp || '—'}</div>
            <div><span style={{ color: '#64748b' }}>Primary Speed:</span> <strong>{primaryBw ? `${primaryBw}` : '—'}</strong></div>
            <div><span style={{ color: '#64748b' }}>Backup / Secondary ISP:</span> {formatYesNo(secondaryIspAvail)}{secondaryIsp ? ` (${secondaryIsp})` : ''}</div>
            {secondaryIspAvail && <div><span style={{ color: '#64748b' }}>Secondary Speed:</span> {secondaryBw ?? '—'}</div>}
            <div><span style={{ color: '#64748b' }}>Dongle Backup Available?</span> {formatYesNo(inf.backupDonglesAvailable)}</div>
            <div><span style={{ color: '#64748b' }}>Extra Hardware Available?</span> {formatYesNo(inf.extraHardwareAvailable)}{spareItems.length > 0 ? ` (${spareItems.join(', ')})` : ''}</div>
            <div><span style={{ color: '#64748b' }}>IP Scanning Available?</span> {formatYesNo(inf.ipScanningAvailable)}</div>
            <div><span style={{ color: '#64748b' }}>Network Diagram Available?</span> {formatYesNo(inf.networkDiagramAvailable)}</div>
            <div><span style={{ color: '#64748b' }}>LAN Type / Speed:</span> {inf.lanType || (inf.lanStructured ? 'Structured CAT6' : '—')}{inf.lanSpeed ? ` (${inf.lanSpeed})` : ''}</div>
          </div>
        </div>
      </div>

      {(powerMedia.length > 0 || networkDiagramDoc) && (
        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.9375rem', fontWeight: 700, color: '#1e40af' }}>
            Power & Network Media / Diagram
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {networkDiagramDoc && setPreviewDocUrl && (
              <button
                type="button"
                className="btn btn-xs btn-secondary"
                onClick={() =>
                  setPreviewDocUrl({
                    docId: networkDiagramDoc.id,
                    fileUrl: networkDiagramDoc.fileUrl,
                    fileName: networkDiagramDoc.fileName,
                    mimeType: networkDiagramDoc.mimeType,
                    title: 'Network Diagram',
                  })
                }
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Eye size={12} /> Network Diagram ({networkDiagramDoc.fileName})
              </button>
            )}
            {powerMedia.map((asset) => (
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
