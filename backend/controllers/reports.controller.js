// controllers/reports.controller.js
import Reports from '../models/Reports.js';
import { calcularPaginacion, filtrarExacto,  } from '../utils/paginationAndFilters.js';


// 1. GET — Listar reportes (Solo Admin, con filtros avanzados)

export const getReports = async (req, res, next) => {
    try {
        const { pageNum, limitNum, skip } = calcularPaginacion(req.query);

        const filtros = {
            ...filtrarExacto(req.query, ['estado','usuarioReportado', 'usuarioReporte']),
        };

        const [reportes, total] = await Promise.all([
            Reports.find(filtros)
                .populate('usuarioReporte', 'nombre imagenPerfil')
                .populate('usuarioReportado', 'nombre imagenPerfil')
                .populate('asunto', 'nombre gravedad') 
                .populate('publicacionReportada', 'titulo codigoCorto') 
                .populate('adminResponsable', 'nombre')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Reports.countDocuments(filtros)
        ]);

        res.json({
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum),
            reportes
        });
    } catch (err) {
        next(err);
    }
};


// 2. GET — Obtener un reporte por ID (Solo Admin)

export const getReportById = async (req, res, next) => {
    try {
        const reporte = await Reports.findById(req.params.id)
            .populate('usuarioReporte', 'nombre email')
            .populate('usuarioReportado', 'nombre email')
            .populate('asunto')
            .populate('publicacionReportada');

        if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
        res.json(reporte);
    } catch (err) {
        next(err);
    }
};


// 3. POST — Crear reporte (Usuarios)

export const createReport = async (req, res, next) => {
    try {
        const datosReporte = {
            ...req.body, 
            usuarioReporte: req.usuario.id 
        };

        const nuevoReporte = await Reports.create(datosReporte);
        res.status(201).json({ mensaje: 'Reporte enviado para revisión', reporte: nuevoReporte });
    } catch (err) {
        next(err);
    }
};


// 4. PATCH — Actualizar estado del reporte (Solo Admin)

export const updateReportStatus = async (req, res, next) => {
    try {
        const { estado } = req.body;

        const actualizar = await Reports.findByIdAndUpdate(
            req.params.id,
            { 
                estado, 
                adminResponsable: req.usuario.id 
            },
            { new: true, runValidators: true }
        );

        if (!actualizar) return res.status(404).json({ error: 'Reporte no encontrado' });
        res.json({ mensaje: `Reporte actualizado a ${estado}`, reporte: actualizar });
    } catch (err) {
        next(err);
    }
};


// 5. DELETE — Eliminar reporte (Solo Admin)

export const deleteReport = async (req, res, next) => {
    try {
        // 🚨 Bug corregido: req.params -> req.params.id
        const eliminado = await Reports.findByIdAndDelete(req.params.id);
        
        if (!eliminado) return res.status(404).json({ error: 'Reporte no encontrado' });
        
        res.json({ mensaje: 'Reporte eliminado correctamente', eliminado });
    } catch (err) {
        next(err);
    }
};