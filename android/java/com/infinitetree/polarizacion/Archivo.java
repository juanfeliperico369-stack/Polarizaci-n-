package com.infinitetree.polarizacion;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.OutputStream;

/** Puente "PolArchivo": guarda la lámina en Imágenes/Polarizacion. Desde Android 10 no necesita ningún permiso; antes devuelve false. */
public class Archivo {
    static final int TOPE = 12 * 1024 * 1024;
    private final Context c;

    Archivo(Context c) { this.c = c.getApplicationContext(); }

    static boolean esPng(byte[] d) { return d.length > 8 && (d[0] & 0xff) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G'; }

    @JavascriptInterface
    public boolean imagen(String b64) {
        if (Build.VERSION.SDK_INT < 29 || b64 == null || b64.length() > TOPE) return false;
        Uri u = null;
        ContentResolver r = c.getContentResolver();
        try {
            byte[] d = Base64.decode(b64, Base64.DEFAULT);
            if (!esPng(d)) return false;
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, "polarizacion-" + System.currentTimeMillis() + ".png");
            v.put(MediaStore.MediaColumns.MIME_TYPE, "image/png");
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, "Pictures/Polarizacion");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            u = r.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            if (u == null) return false;
            try (OutputStream o = r.openOutputStream(u)) { if (o == null) throw new java.io.IOException(); o.write(d); }
            v.clear();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            r.update(u, v, null, null);
            return true;
        } catch (Exception e) {
            if (u != null) try { r.delete(u, null, null); } catch (Exception e2) { }
            return false;
        }
    }
}
