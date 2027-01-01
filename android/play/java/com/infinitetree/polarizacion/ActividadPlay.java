package com.infinitetree.polarizacion;

/** La app de Google Play: el mismo juego, con la tienda y los anuncios de Google conectados en window.PolNativo. */
public class ActividadPlay extends MainActivity {
    PuentePlay play;

    @Override protected void puentes() { play = new PuentePlay(this, web); web.addJavascriptInterface(play, "PolNativo"); }

    @Override protected void onResume() { super.onResume(); if (play != null) play.tienda.alVolver(); }

    @Override protected void onDestroy() { if (play != null) play.cerrar(); super.onDestroy(); }
}
