import React, { useRef, useState, useLayoutEffect, useEffect, useMemo } from 'react';

// Dimensiones reales de una hoja A4 (210mm x 297mm a 96 DPI) para que vista previa e impresión coincidan 1:1
const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1122;
const PAGE_PADDING_X = 60; // ~16mm
const PAGE_PADDING_Y = 52; // ~14mm
// Altura máxima útil por hoja descontando padding superior e inferior
const MAX_CONTENT_HEIGHT = PAGE_HEIGHT - PAGE_PADDING_Y * 2;

/**
 * Formatea una fecha YYYY-MM-DD en texto legible español tipo "Cancún, Quintana Roo 27 Noviembre 2026"
 * @param {string} dateStr Fecha en formato YYYY-MM-DD
 * @returns {string} Fecha formateada
 */
function formatPreviewDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const months = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];
    const monthName = months[monthIdx] || '';
    return `Cancún, Quintana Roo ${day} ${monthName} ${year}`;
}

/**
 * Encabezado oficial del acta (se muestra en la primera hoja)
 */
function ActaHeader({ formData, clientName }) {
    return (
        <>
            {/* Encabezado con logo y razón social */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '180px', height: '65px', position: 'relative' }}>
                    <img
                        src="/img/atecno.png"
                        alt="Logo Atecno"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                </div>
                <h2 style={{
                    margin: 0,
                    fontFamily: 'Roboto, sans-serif',
                    textDecoration: 'underline',
                    fontWeight: 'bold',
                    fontSize: '16px',
                    color: '#000000',
                    textAlign: 'right'
                }}>
                    ACCI TECNOLOGY S.A. DE CV
                </h2>
            </div>

            {/* Dirección y RFC */}
            <div style={{ textAlign: 'center', fontSize: '11px', marginTop: '14px', color: '#000000', lineHeight: '1.4' }}>
                <div>Cto. Privada Residencial Nichupte. SM 512, MZ-12, LT-06.CP:77534. Cancún.</div>
                <div>Benito Juarez. Quintana Roo</div>
                <div style={{ fontWeight: 'bold' }}>RFC: ATE031119PEA</div>
                <div style={{
                    height: '4px',
                    backgroundColor: '#000000',
                    margin: '10px auto 14px auto',
                    width: '100%'
                }} />
            </div>

            {/* Fecha de entrega */}
            <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '12px', margin: '10px 0 16px 0' }}>
                {formatPreviewDate(formData.fecha_entrega)}
            </div>

            {/* Título Acta de Entrega */}
            <h1 style={{
                textAlign: 'center',
                fontSize: '17px',
                fontWeight: 'bold',
                textDecoration: 'underline',
                margin: '18px 0 16px 0',
                letterSpacing: '0.5px'
            }}>
                ACTA DE ENTREGA
            </h1>

            {/* Nombre del Cliente */}
            <div style={{ marginTop: '16px', fontSize: '13px' }}>
                <span style={{ textDecoration: 'none', fontWeight: '600' }}>
                    {clientName || '(Sin cliente seleccionado)'}
                </span>
            </div>

            {/* Leyenda y Orden de Compra */}
            <p style={{ margin: '14px 0 10px 0', fontSize: '13px' }}>
                Se hace entrega del siguiente material:
            </p>
            <div style={{ fontSize: '13px', marginBottom: '14px' }}>
                <span style={{ fontWeight: 'bold' }}>OC: </span>
                <span style={{ paddingBottom: '2px', minWidth: '150px', display: 'inline-block' }}>
                    {formData.numero_orden_compra || '—'}
                </span>
            </div>
        </>
    );
}

/**
 * Renderiza un concepto/material individual en formato texto (descripción + orden de producción indivisibles)
 */
function ActaItemBlock({ item, index, showProductionOrder }) {
    return (
        <div style={{ padding: '7px 0', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <p style={{
                margin: '0 0 4px 0',
                fontSize: '13px',
                fontWeight: '500',
                color: '#111827',
                lineHeight: '1.4',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
            }}>
                {index + 1}- &nbsp;&nbsp; MOD: {item.description || '—'}
            </p>
            {showProductionOrder && item.productionOrder && (
                <p style={{
                    margin: '2px 0 0 24px',
                    fontSize: '12.5px',
                    fontWeight: 'bold',
                    color: '#111827',
                    wordBreak: 'break-word'
                }}>
                    SERIE #: {item.productionOrder}
                </p>
            )}
        </div>
    );
}

/**
 * Bloque de firmas al final del documento
 */
function ActaSignatures() {
    return (
        <div style={{ marginTop: 'auto', paddingTop: '20px', paddingBottom: '48px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: '16px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '12px', minWidth: '140px' }}>
                    RECIBE CONFORME:
                </span>
                <div style={{ flex: 1, borderBottom: '1px solid #000000', height: '18px' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: '30px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '12px', minWidth: '140px' }}>
                    ENTREGA:
                </span>
                <div style={{ flex: 1, borderBottom: '1px solid #000000', height: '18px' }} />
            </div>
        </div>
    );
}

export default function PreviewActaDeEntrega({
    formData,
    clientName,
    items,
    showProductionOrder
}) {
    const printContentRef = useRef(null);
    const previewViewportRef = useRef(null);
    const measureHeaderRef = useRef(null);
    const measureSignaturesRef = useRef(null);
    const measureItemRefs = useRef([]);

    const [previewScale, setPreviewScale] = useState(0.75);

    // Ajustar escala visual de las hojas A4 al ancho disponible del panel de vista previa
    useEffect(() => {
        const viewportEl = previewViewportRef.current;
        if (!viewportEl) return;

        const updateScale = () => {
            const availableWidth = viewportEl.clientWidth - 36;
            if (availableWidth > 0) {
                setPreviewScale(Math.min(1, availableWidth / PAGE_WIDTH));
            }
        };

        updateScale();
        const observer = new ResizeObserver(updateScale);
        observer.observe(viewportEl);
        return () => observer.disconnect();
    }, []);

    // Normalizar ítems con contenido para paginación
    const validItems = useMemo(() => {
        if (!items || !items.some(item => item.description.trim() !== '')) {
            return [];
        }
        return items.map((item, idx) => ({ ...item, originalIndex: idx }));
    }, [items]);

    // Estado que almacena la lista de ítems asignados a cada hoja (todas comparten encabezado y firmas)
    const [pages, setPages] = useState([[]]);

    // Medir alturas reales en el DOM oculto y repartir los ítems en hojas A4
    useLayoutEffect(() => {
        const headerHeight = measureHeaderRef.current
            ? measureHeaderRef.current.getBoundingClientRect().height
            : 320;
        const signaturesHeight = measureSignaturesRef.current
            ? measureSignaturesRef.current.getBoundingClientRect().height
            : 110;

        if (validItems.length === 0) {
            setPages([[]]);
            return;
        }

        // Cada hoja incluye encabezado + margen superior (16px) + firmas al pie
        const availableItemsHeight = Math.max(120, MAX_CONTENT_HEIGHT - headerHeight - 16 - signaturesHeight);

        const calculatedPages = [];
        let currentPageItems = [];
        let usedItemsHeight = 0;

        validItems.forEach((item, i) => {
            const itemEl = measureItemRefs.current[i];
            const itemHeight = itemEl ? itemEl.getBoundingClientRect().height : 48;

            // Si el ítem ya no cabe junto con el encabezado y las firmas, pasar a una nueva hoja
            if (usedItemsHeight + itemHeight > availableItemsHeight && currentPageItems.length > 0) {
                calculatedPages.push(currentPageItems);
                currentPageItems = [item];
                usedItemsHeight = itemHeight;
            } else {
                currentPageItems.push(item);
                usedItemsHeight += itemHeight;
            }
        });

        if (currentPageItems.length > 0) {
            calculatedPages.push(currentPageItems);
        }

        setPages(calculatedPages);
    }, [validItems, formData, clientName, showProductionOrder]);

    // Acción para imprimir o guardar como PDF todas las hojas de la vista previa
    const handlePrint = () => {
        if (!printContentRef.current) return;
        const printWindow = window.open('', '_blank', 'width=900,height=1100');
        if (!printWindow) {
            alert('Por favor permite ventanas emergentes para imprimir');
            return;
        }

        // Usar exactamente la misma fuente computada que tiene la vista previa
        const computedFont = window.getComputedStyle(printContentRef.current).fontFamily || 'serif';

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Acta de Entrega - ${formData.numero_orden_compra || 'Sin OC'}</title>
                <meta charset="utf-8" />
                <style>
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    * {
                        box-sizing: border-box;
                    }
                    body {
                        font-family: ${computedFont};
                        color: #020305ff;
                        margin: 0;
                        padding: 0;
                        background: #fff;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .print-wrapper {
                        width: 100%;
                        margin: 0;
                        padding: 0;
                    }
                    .preview-page-scaler {
                        width: 100% !important;
                        height: auto !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        page-break-after: always;
                        break-after: page;
                    }
                    .preview-page-scaler:last-child {
                        page-break-after: auto;
                        break-after: auto;
                    }
                    .preview-page {
                        transform: none !important;
                        width: 210mm !important;
                        max-width: none !important;
                        height: 296mm !important;
                        min-height: 296mm !important;
                        padding: 14mm 16mm !important;
                        margin: 0 auto !important;
                        box-shadow: none !important;
                        border-radius: 0 !important;
                        overflow: hidden !important;
                        display: flex !important;
                        flex-direction: column !important;
                        box-sizing: border-box !important;
                    }
                    .preview-page-footer {
                        display: none !important;
                    }
                </style>
            </head>
            <body>
                <div class="print-wrapper">
                    ${printContentRef.current.innerHTML}
                </div>
                <script>
                    window.onload = function() {
                        window.focus();
                        window.print();
                        window.close();
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    // Descargar como PDF usando el driver nativo de impresión/guardado en PDF del navegador
    const handleDownloadPdf = () => {
        handlePrint();
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            background: '#F1F5F9',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            position: 'relative'
        }}>
            {/* Contenedor oculto con el ancho exacto útil de la hoja para medir alturas reales */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    visibility: 'hidden',
                    pointerEvents: 'none',
                    zIndex: -1,
                    width: `${PAGE_WIDTH - PAGE_PADDING_X * 2}px`,
                    fontSize: '13px',
                    lineHeight: '1.4'
                }}
            >
                <div ref={measureHeaderRef}>
                    <ActaHeader formData={formData} clientName={clientName} />
                </div>
                <div>
                    {validItems.map((item, i) => (
                        <div key={i} ref={el => { measureItemRefs.current[i] = el; }}>
                            <ActaItemBlock
                                item={item}
                                index={item.originalIndex}
                                showProductionOrder={showProductionOrder}
                            />
                        </div>
                    ))}
                </div>
                <div ref={measureSignaturesRef}>
                    <ActaSignatures />
                </div>
            </div>

            {/* Barra superior de la vista previa con contador de hojas y botones */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                padding: '10px 14px',
                background: '#FFFFFF',
                borderBottom: '1px solid #E2E8F0'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#64748B' }}>
                        visibility
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>
                        Vista Previa
                    </span>
                    <span style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#475569',
                        background: '#F1F5F9',
                        padding: '2px 8px',
                        borderRadius: '12px'
                    }}>
                        {pages.length} {pages.length === 1 ? 'hoja' : 'hojas'}
                    </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                        type="button"
                        onClick={handlePrint}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            background: '#FFFFFF',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#000000ff',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#F1F5F9';
                            e.currentTarget.style.borderColor = '#94A3B8';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#FFFFFF';
                            e.currentTarget.style.borderColor = '#CBD5E1';
                        }}
                        title="Imprimir documento"
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>
                            print
                        </span>
                        Imprimir
                    </button>

                    <button
                        type="button"
                        onClick={handleDownloadPdf}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            background: '#0284C7',
                            border: '1px solid #0284C7',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#FFFFFF',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0369A1'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0284C7'}
                        title="Descargar como PDF"
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>
                            download
                        </span>
                        Descargar PDF
                    </button>
                </div>
            </div>

            {/* Contenedor con scroll de las hojas A4 individuales */}
            <div
                ref={previewViewportRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '20px'
                }}
            >
                <div
                    ref={printContentRef}
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '20px',
                        width: '100%'
                    }}
                >
                    {pages.map((pageItems, pageIndex) => (
                        <div
                            key={pageIndex}
                            className="preview-page-scaler"
                            style={{
                                width: `${PAGE_WIDTH * previewScale}px`,
                                height: `${PAGE_HEIGHT * previewScale}px`,
                                flexShrink: 0,
                                position: 'relative'
                            }}
                        >
                            <div
                                className="preview-page"
                                style={{
                                    width: `${PAGE_WIDTH}px`,
                                    height: `${PAGE_HEIGHT}px`,
                                    minHeight: `${PAGE_HEIGHT}px`,
                                    transform: `scale(${previewScale})`,
                                    transformOrigin: 'top left',
                                    background: '#FFFFFF',
                                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                    borderRadius: '4px',
                                    padding: `${PAGE_PADDING_Y}px ${PAGE_PADDING_X}px`,
                                    fontSize: '13px',
                                    color: '#111827',
                                    lineHeight: '1.4',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    position: 'relative',
                                    boxSizing: 'border-box'
                                }}
                            >
                                {/* Encabezado en todas las hojas */}
                                <ActaHeader formData={formData} clientName={clientName} />

                                {/* Conceptos / Materiales asignados a esta hoja */}
                                <div style={{ marginTop: '16px' }}>
                                    {pageItems.length > 0 ? (
                                        pageItems.map((item) => (
                                            <ActaItemBlock
                                                key={item.originalIndex}
                                                item={item}
                                                index={item.originalIndex}
                                                showProductionOrder={showProductionOrder}
                                            />
                                        ))
                                    ) : (
                                        <p style={{ margin: '14px 0', fontSize: '13px', color: '#94A3B8', fontStyle: 'italic' }}>
                                            (Sin material agregado aún)
                                        </p>
                                    )}
                                </div>

                                {/* Pie con firmas en todas las hojas */}
                                <ActaSignatures />

                                {/* Indicador sutil de página en la parte inferior derecha (no se imprime) */}
                                {pages.length > 1 && (
                                    <div
                                        className="preview-page-footer"
                                        style={{
                                            position: 'absolute',
                                            bottom: '14px',
                                            right: '24px',
                                            fontSize: '11px',
                                            color: '#94A3B8'
                                        }}
                                    >
                                        Página {pageIndex + 1} de {pages.length}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
