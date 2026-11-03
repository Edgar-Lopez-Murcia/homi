import xss from 'xss';

const opcionesXss = {
    whiteList: {},                          
    stripIgnoreTag: true,                   
    stripIgnoreTagBody: ['script', 'style']
};

const CAMPOS_EXCLUIDOS = new Set(['contrasena', 'password', 'token', 'imagenPerfil']);
const LLAVES_PELIGROSAS = new Set(['__proto__', 'constructor', 'prototype']);

const esObjetoPlano = (v) => {
    if (v === null || typeof v !== 'object') return false;
    const proto = Object.getPrototypeOf(v);
    return proto === Object.prototype || proto === null;
};

const limpiar = (valor, llave = '') => {
    if (typeof valor === 'string') {
        return CAMPOS_EXCLUIDOS.has(llave) ? valor.trim() : xss(valor, opcionesXss).trim();
    }
    if (Array.isArray(valor)) return valor.map((v) => limpiar(v, llave));
    if (esObjetoPlano(valor)) {
        const resultado = {};
        for (const k of Object.keys(valor)) {
            if (LLAVES_PELIGROSAS.has(k)) continue;
            resultado[k] = limpiar(valor[k], k);
        }
        return resultado;
    }
    return valor;
};

const sanitizarEntradas = (req, res, next) => {
    if (req.body) req.body = limpiar(req.body);

    if (req.query) {
        const queryLimpia = limpiar(req.query);
        Object.keys(req.query).forEach(key => delete req.query[key]);
        Object.assign(req.query, queryLimpia);
    }

    if (req.params) {
        const paramsLimpios = limpiar(req.params);
        Object.keys(req.params).forEach(key => delete req.params[key]);
        Object.assign(req.params, paramsLimpios);
    }

    next();
};

export default sanitizarEntradas;
