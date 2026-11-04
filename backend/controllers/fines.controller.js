import Fines from '../models/Fines.js';
import { calcularPaginacion } from '../utils/paginationAndFilters.js';

// 1. GET — Listar multas (Admin)
export const getAllFines = async (req, res, next) => {
    try {
        const { estadoPenalizacion, pagada } = req.query;
        const { pageNum, limitNum, skip } = calcularPaginacion(req.query);

        const filtros = {};
        if (estadoPenalizacion) filtros.estadoPenalizacion = estadoPenalizacion;
        if (pagada !== undefined) filtros.pagada = pagada === 'true';

        const [multas, total] = await Promise.all([
            Fines.find(filtros)
                .populate('usuarioPenalizado', 'nombre email estado')
                .populate('reportesOrigen', 'asunto comentario')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Fines.countDocuments(filtros)
        ]);

        res.json({ total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum), multas });
    } catch (err) { next(err); }
};

// 2. GET — Ver mis multas (Usuario)
export const getMyFines = async (req, res, next) => {
    try {
        const multas = await Fines.find({ usuarioPenalizado: req.usuario.id })
            .populate('reportesOrigen', 'asunto comentario')
            .sort({ createdAt: -1 })
            .lean();

        res.json(multas);
    } catch (err) { next(err); }
};

// 3. POST — Crear multa (Admin)
export const createFine = async (req, res, next) => {
    try {
        const nuevaMulta = await Fines.create(req.body);
        res.status(201).json({ mensaje: 'Multa creada correctamente', multa: nuevaMulta });
    } catch (err) { next(err); }
};

// 4. PUT — Actualizar pago/estado (Admin)
export const updateFine = async (req, res, next) => {
    try {
        const { pagada, estadoPenalizacion } = req.body;

        const multaActualizada = await Fines.findByIdAndUpdate(
            req.params.id,
            { pagada, estadoPenalizacion },
            { new: true, runValidators: true }
        );

        if (!multaActualizada) return res.status(404).json({ error: 'Multa no encontrada' });
        res.json({ mensaje: 'Estado de multa actualizado', multa: multaActualizada });
    } catch (err) { next(err); }
};

// 5. DELETE — Eliminar multa (Admin)
export const deleteFine = async (req, res, next) => {
    try {
        const eliminada = await Fines.findByIdAndDelete(req.params.id);
        if (!eliminada) return res.status(404).json({ error: 'Multa no encontrada' });
        res.json({ mensaje: 'Multa eliminada', eliminada });
    } catch (err) { next(err); }
};