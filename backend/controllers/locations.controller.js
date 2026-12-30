import Properties from '../models/Properties.js';

export async function getLocations(req, res, next) {
    try {
        const ubicaciones = await Properties.aggregate([
            {
                $match: {
                    estado: 'disponible',
                    municipio: { $type: 'string' },
                    departamento: { $type: 'string' }
                }
            },
            {
                $group: {
                    _id: {
                        municipio: { $trim: { input: '$municipio' } },
                        departamento: { $trim: { input: '$departamento' } }
                    },
                    total: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    municipio: '$_id.municipio',
                    departamento: '$_id.departamento',
                    total: 1
                }
            },
            { $match: { municipio: { $ne: '' }, departamento: { $ne: '' } } },
            { $sort: { total: -1, municipio: 1, departamento: 1 } }
        ]).collation({ locale: 'es', strength: 2 });

        res.json(ubicaciones);
    } catch (error) {
        next(error);
    }
}