package com.infinitetree.polarizacion;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.JavascriptInterface;

/** Puente del juego de fondo: recibe una foto de la partida al salir y devuelve lo decidido al volver. */
final class PolSegundo {
    private final Activity a;
    PolSegundo(Activity a) { this.a = a; }

    /** El permiso se pide solo cuando quien juega enciende la opción. */
    @JavascriptInterface public void activar() {
        a.runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= 33 && a.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                a.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        });
    }

    @JavascriptInterface public void sale(String json) { Segundo.empezar(a.getApplicationContext(), json); }

    @JavascriptInterface public String vuelve() { return Segundo.terminar(a.getApplicationContext()); }
}
