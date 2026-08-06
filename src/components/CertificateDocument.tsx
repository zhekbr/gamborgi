'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Certificate, BrandSettings } from '@/lib/types';

interface CertificateDocumentProps {
  certificate: Certificate;
  brandSettings: BrandSettings;
  id?: string;
  isPublicView?: boolean;
}

export const CertificateDocument: React.FC<CertificateDocumentProps> = ({
  certificate,
  brandSettings,
  id = 'certificate-a4-document',
  isPublicView = false
}) => {
  // Public verification URL
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://marcogamborgi.com.br';
  const verifyUrl = `${baseUrl}/verificar/${certificate.numero_serie}`;

  const opacity = brandSettings.opacidade_marca_dagua || 0.10;

  return (
    <div className="w-full flex justify-center overflow-x-auto p-2 sm:p-4 print:p-0">
      {/* A4 Landscape Ratio Container: 297mm x 210mm (aspect-ratio ~ 1.414) */}
      <div
        id={id}
        className="relative font-serif print:shadow-none print:m-0"
        style={{
          width: '1000px',
          height: '707px',
          minWidth: '1000px',
          minHeight: '707px',
          backgroundColor: '#fffdfa',
          color: '#0f172a',
          boxSizing: 'border-box',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
      >
        {/* Outer Frame / Moldura Decorativa */}
        <div 
          className="absolute inset-4 pointer-events-none p-1"
          style={{ border: '2px solid rgba(146, 64, 14, 0.6)' }}
        >
          <div 
            className="w-full h-full p-2 relative"
            style={{ border: '1px solid rgba(180, 83, 9, 0.4)' }}
          >
            {/* Corner Decorative Ornaments */}
            <div className="absolute -top-1 -left-1 w-6 h-6" style={{ borderTop: '2px solid #92400e', borderLeft: '2px solid #92400e' }} />
            <div className="absolute -top-1 -right-1 w-6 h-6" style={{ borderTop: '2px solid #92400e', borderRight: '2px solid #92400e' }} />
            <div className="absolute -bottom-1 -left-1 w-6 h-6" style={{ borderBottom: '2px solid #92400e', borderLeft: '2px solid #92400e' }} />
            <div className="absolute -bottom-1 -right-1 w-6 h-6" style={{ borderBottom: '2px solid #92400e', borderRight: '2px solid #92400e' }} />
          </div>
        </div>

        {/* Central Watermark / Marca D'água */}
        <div 
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden"
          style={{ opacity }}
        >
          <img
            src={brandSettings.marca_dagua_url}
            alt="Marca D'água Marco Gamborgi"
            className="w-96 h-96 object-contain"
            crossOrigin={brandSettings.marca_dagua_url?.startsWith('http') ? 'anonymous' : undefined}
          />
        </div>

        {/* Inner Content Area */}
        <div className="relative z-10 h-full flex flex-col justify-between p-10">
          
          {/* HEADER */}
          <div 
            className="flex items-center justify-between pb-4"
            style={{ borderBottom: '2px solid rgba(146, 64, 14, 0.2)' }}
          >
            <div className="flex items-center gap-4">
              {brandSettings.logo_url && (
                <img
                  src={brandSettings.logo_url}
                  alt="Logo Marco Gamborgi"
                  className="h-16 w-auto object-contain"
                  crossOrigin={brandSettings.logo_url?.startsWith('http') ? 'anonymous' : undefined}
                />
              )}
            </div>

            <div className="text-right">
              <span 
                className="inline-block text-[11px] font-sans uppercase tracking-[0.3em] font-semibold px-3 py-1 rounded mb-1"
                style={{ color: '#78350f', backgroundColor: 'rgba(254, 243, 199, 0.6)', border: '1px solid rgba(146, 64, 14, 0.2)' }}
              >
                Documento Oficial de Garantia & Autenticidade
              </span>
              <h1 className="text-2xl font-bold tracking-wide" style={{ color: '#0f172a' }}>
                CERTIFICADO DE AUTENTICIDADE
              </h1>
              <p className="text-xs font-sans tracking-wider uppercase font-semibold" style={{ color: '#78350f' }}>
                CUTELARIA ARTESANAL MARCO GAMBORGI
              </p>
            </div>
          </div>

          {/* SERIAL NUMBER & CLIENT BADGE */}
          <div 
            className="flex items-center justify-between my-2 px-4 py-2 rounded"
            style={{ backgroundColor: 'rgba(120, 53, 15, 0.05)', border: '1px solid rgba(146, 64, 14, 0.15)' }}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-sans font-bold uppercase tracking-widest" style={{ color: '#78350f' }}>Nº de Série:</span>
              <span 
                className="font-mono text-sm font-black tracking-widest px-2 py-0.5 rounded"
                style={{ color: '#451a03', backgroundColor: 'rgba(253, 230, 138, 0.6)', border: '1px solid rgba(146, 64, 14, 0.3)' }}
              >
                {certificate.numero_serie}
              </span>
              {certificate.status === 'revogado' && (
                <span className="font-sans text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wider" style={{ backgroundColor: '#dc2626', color: '#ffffff' }}>
                  CERTIFICADO REVOGADO
                </span>
              )}
            </div>

            {certificate.comprador && (
              <div className="text-xs font-sans">
                <span className="font-medium" style={{ color: '#64748b' }}>Proprietário / Cliente: </span>
                <span className="font-bold" style={{ color: '#0f172a' }}>{certificate.comprador}</span>
              </div>
            )}

            <div className="text-xs font-sans" style={{ color: '#475569' }}>
              <span>Data de Conclusão: </span>
              <span className="font-semibold" style={{ color: '#0f172a' }}>
                {certificate.data_conclusao ? new Date(certificate.data_conclusao + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}
              </span>
            </div>
          </div>

          {/* MAIN TWO-COLUMN BODY */}
          <div className="grid grid-cols-12 gap-6 my-2 flex-1 items-start">
            
            {/* LEFT COLUMN: KNIFE PHOTO & QR CODE */}
            <div className="col-span-5 flex flex-col items-center justify-between h-full space-y-3">
              {/* Photo Box */}
              <div 
                className="relative w-full flex-1 max-h-[260px] rounded overflow-hidden flex items-center justify-center p-1"
                style={{ backgroundColor: '#f8fafc', border: '2px solid rgba(146, 64, 14, 0.3)' }}
              >
                {certificate.foto_url ? (
                  <div className="w-full h-full relative rounded overflow-hidden flex items-center justify-center">
                    <svg 
                      className="w-full h-full max-h-[250px] object-contain rounded"
                      viewBox="0 0 1000 1000"
                      preserveAspectRatio="xMidYMid meet"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <image
                        href={certificate.foto_url}
                        xlinkHref={certificate.foto_url}
                        x="0"
                        y="0"
                        width="1000"
                        height="1000"
                        preserveAspectRatio="xMidYMid meet"
                      />
                    </svg>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-amber-900/40 text-center">
                    <span className="text-xs font-sans italic font-medium">Foto não disponível</span>
                  </div>
                )}
              </div>

              {/* QR Code & Verification Block */}
              <div 
                className="w-full flex items-center justify-between p-2.5 rounded shadow-sm"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: '1px solid rgba(146, 64, 14, 0.2)' }}
              >
                <div className="flex-1 pr-2">
                  <p className="text-[11px] font-sans font-bold" style={{ color: '#0f172a' }}>Verificação Digital</p>
                  <p className="text-[9px] font-sans leading-tight mt-0.5" style={{ color: '#475569' }}>
                    Escanear para autenticar no registro oficial da Cutelaria Gamborgi.
                  </p>
                </div>
                <div className="p-1 rounded" style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
                  <QRCodeSVG
                    value={verifyUrl}
                    size={52}
                    level="M"
                    includeMargin={false}
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: TECHNICAL SPECS TABLE */}
            <div className="col-span-7 flex flex-col justify-between h-full pl-2 min-w-0 overflow-hidden">
              <div>
                <h2 
                  className="text-xl font-bold pb-1 mb-2 flex items-baseline gap-2 flex-wrap break-words max-w-full"
                  style={{ color: '#451a03', borderBottom: '1px solid rgba(146, 64, 14, 0.3)', wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                >
                  <span className="break-words max-w-full">{certificate.nome_peca}</span>
                  {certificate.edicao && (
                    <span className="text-xs font-sans font-normal italic shrink-0" style={{ color: '#92400e' }}>
                      (Edição: #{certificate.edicao})
                    </span>
                  )}
                </h2>

                {certificate.descricao && (
                  <p className="text-xs font-sans italic mb-3 leading-relaxed break-words max-w-full" style={{ color: '#334155', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                    "{certificate.descricao}"
                  </p>
                )}

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-sans">
                  
                  {/* Modelo */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Modelo:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.modelo || 'Artesanal'}>
                      {certificate.modelo || 'Artesanal'}
                    </span>
                  </div>

                  {/* Padrão Damasco / Aço */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Aço / Padrão:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.tipo_aco_damasco}>
                      {certificate.tipo_aco_damasco}
                    </span>
                  </div>

                  {/* Tamanho Total (Polegadas / cm) */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Tamanho Total:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }}>
                      {certificate.tamanho_total_pol || (certificate.comprimento_total_cm ? (certificate.comprimento_total_cm / 2.54).toFixed(1) : '-')}″ ({certificate.comprimento_total_cm} cm)
                    </span>
                  </div>

                  {/* Tamanho Lâmina (Polegadas / cm) */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Tamanho Lâmina:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }}>
                      {certificate.tamanho_lamina_pol || (certificate.comprimento_lamina_cm ? (certificate.comprimento_lamina_cm / 2.54).toFixed(1) : '-')}″ ({certificate.comprimento_lamina_cm} cm)
                    </span>
                  </div>

                  {/* Espessura */}
                  {certificate.espessura_mm ? (
                    <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                      <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Espessura:</span>
                      <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }}>{certificate.espessura_mm} mm</span>
                    </div>
                  ) : null}

                  {/* Desbaste */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Desbaste:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.desbaste || 'Custom'}>
                      {certificate.desbaste || 'Custom'}
                    </span>
                  </div>

                  {/* Têmpera */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Têmpera:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.tempera || certificate.tratamento_termico}>
                      {certificate.tempera || certificate.tratamento_termico || 'Seletiva'}
                    </span>
                  </div>

                  {/* Tipo de Construção */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Construção:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.tipo_construcao}>
                      {certificate.tipo_construcao || 'Full-Tang'}
                    </span>
                  </div>

                  {/* Acabamento */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Acabamento:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.acabamento}>
                      {certificate.acabamento || 'Acetinado'}
                    </span>
                  </div>

                  {/* Material do Cabo */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Material do Cabo:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.material_cabo}>
                      {certificate.material_cabo}
                    </span>
                  </div>

                  {/* Bainha */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Bainha:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }} title={certificate.material_bainha}>
                      {certificate.material_bainha || 'Couro Bovino'}
                    </span>
                  </div>

                  {/* Data de Conclusão */}
                  <div className="flex justify-between pb-1 min-w-0" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                    <span className="font-medium shrink-0 mr-1" style={{ color: '#64748b' }}>Data de Conclusão:</span>
                    <span className="font-bold truncate max-w-[130px]" style={{ color: '#0f172a' }}>
                      {new Date(certificate.data_conclusao + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                </div>

                {certificate.observacoes && (
                  <div 
                    className="mt-3 p-2 rounded text-[11px] font-sans break-words max-w-full overflow-hidden"
                    style={{ 
                      backgroundColor: 'rgba(254, 243, 199, 0.6)', 
                      border: '1px solid rgba(146, 64, 14, 0.1)', 
                      color: '#334155',
                      wordBreak: 'break-word',
                      overflowWrap: 'anywhere'
                    }}
                  >
                    <span className="font-bold" style={{ color: '#78350f' }}>Observações: </span>
                    <span>{certificate.observacoes}</span>
                  </div>
                )}
              </div>

              {/* DECLARATION OF AUTHENTICITY */}
              <p className="text-[10px] font-sans italic leading-snug mt-2" style={{ color: '#475569' }}>
                Atesto que a peça descrita acima foi integralmente forjada e usinada de forma artesanal na oficina de Cutelaria Marco Gamborgi, atendendo aos mais rigorosos padrões de qualidade, têmpera e acabamento.
              </p>
            </div>
          </div>

          {/* SIGNATURE & STAMP FOOTER */}
          <div 
            className="flex items-end justify-between pt-3 mt-1"
            style={{ borderTop: '1px solid rgba(146, 64, 14, 0.2)' }}
          >
            {/* Left: Contact Info */}
            <div className="text-xs font-sans space-y-0.5" style={{ color: '#475569' }}>
              <p className="font-bold tracking-wider font-serif" style={{ color: '#0f172a' }}>MARCO GAMBORGI</p>
              <p className="text-[10px]" style={{ color: '#78350f' }}>{brandSettings.site_contato}</p>
              <p className="text-[10px]" style={{ color: '#64748b' }}>{brandSettings.instagram_contato}</p>
            </div>

            {/* Right: Craftsman Signature & Stamp */}
            <div className="flex items-center gap-6">
              {/* Official Stamp */}
              {brandSettings.carimbo_url && (
                <img
                  src={brandSettings.carimbo_url}
                  alt="Carimbo Oficial"
                  className="h-16 w-16 object-contain opacity-90"
                  crossOrigin={brandSettings.carimbo_url?.startsWith('http') ? 'anonymous' : undefined}
                />
              )}

              {/* Signature Block */}
              <div className="text-center">
                {brandSettings.assinatura_url && (
                  <img
                    src={brandSettings.assinatura_url}
                    alt="Assinatura Marco Gamborgi"
                    className="h-12 w-48 object-contain mx-auto"
                    crossOrigin={brandSettings.assinatura_url?.startsWith('http') ? 'anonymous' : undefined}
                  />
                )}
                <div className="w-44 mx-auto mt-1 pt-0.5" style={{ borderTop: '1px solid #94a3b8' }}>
                  <p className="text-xs font-bold font-serif" style={{ color: '#0f172a' }}>{brandSettings.nome_cuteleiro}</p>
                  <p className="text-[10px] font-sans" style={{ color: '#64748b' }}>{brandSettings.cargo_cuteleiro}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
