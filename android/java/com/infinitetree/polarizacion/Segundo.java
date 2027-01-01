package com.infinitetree.polarizacion;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Base64;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * La capital en la notificación. No hay ningún servicio corriendo: el estado se calcula con el tiempo que pasó,
 * se redibuja al tocar un botón y, como mucho, cada quince minutos sin despertar el teléfono.
 */
public class Segundo extends BroadcastReceiver {
    static final int ID = 41;
    static final String CANAL = "capital";
    static final long MAX = 12 * 3600_000L;

    static SharedPreferences pref(Context c) { return c.getSharedPreferences("segundo", Context.MODE_PRIVATE); }
    static File foto(Context c) { return new File(c.getCacheDir(), "segundo.jpg"); }

    static synchronized void empezar(Context c, String json) {
        try {
            JSONObject j = new JSONObject(json);
            byte[] b = Base64.decode(j.optString("img"), Base64.DEFAULT);
            j.remove("img");
            try (FileOutputStream f = new FileOutputStream(foto(c))) { f.write(b); }
            pref(c).edit().clear().putString("j", j.toString()).putString("el", "[]").apply();
            NotificationManager n = c.getSystemService(NotificationManager.class);
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel k = new NotificationChannel(CANAL, j.optString("canal", "Capital"), NotificationManager.IMPORTANCE_LOW);
                k.setShowBadge(false);
                n.createNotificationChannel(k);
            }
            pintar(c);
            c.getSystemService(AlarmManager.class).setInexactRepeating(AlarmManager.RTC, System.currentTimeMillis() + AlarmManager.INTERVAL_FIFTEEN_MINUTES,
                AlarmManager.INTERVAL_FIFTEEN_MINUTES, orden(c, "ver", 0, 0));
        } catch (Exception e) { quitar(c); }
    }

    /** Lo hecho desde la notificación: {t, rec, el}. Después se borra. */
    static synchronized String terminar(Context c) {
        SharedPreferences p = pref(c);
        String s = p.getString("j", null), r = "null";
        if (s != null) try {
            r = new JSONObject().put("t", new JSONObject(s).getLong("t")).put("rec", p.getInt("rec", 0)).put("el", new JSONArray(p.getString("el", "[]"))).toString();
        } catch (Exception e) { r = "null"; }
        p.edit().clear().apply();
        quitar(c);
        return r;
    }

    static void quitar(Context c) {
        c.getSystemService(NotificationManager.class).cancel(ID);
        c.getSystemService(AlarmManager.class).cancel(orden(c, "ver", 0, 0));
    }

    static PendingIntent orden(Context c, String que, int cod, int ix) {
        return PendingIntent.getBroadcast(c, cod, new Intent(c, Segundo.class).setAction(que).putExtra("ix", ix), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override public void onReceive(Context c, Intent i) {
        synchronized (Segundo.class) {
            SharedPreferences p = pref(c);
            String q = String.valueOf(i.getAction());
            if (p.getString("j", null) == null || q.equals("fuera")) { quitar(c); return; }
            try {
                JSONArray el = new JSONArray(p.getString("el", "[]"));
                long h = System.currentTimeMillis();
                if (q.equals("rec") && h - p.getLong("ult", 0) > 1500) p.edit().putInt("rec", Math.min(12, p.getInt("rec", 0) + 1)).putLong("ult", h).apply();
                else if ((q.equals("a") || q.equals("b")) && i.getIntExtra("ix", -1) == el.length()) p.edit().putString("el", el.put(q.equals("a") ? 0 : 1).toString()).apply();
                pintar(c);
            } catch (Exception e) { quitar(c); }
        }
    }

    static void pintar(Context c) throws Exception {
        SharedPreferences p = pref(c);
        JSONObject j = new JSONObject(p.getString("j", "{}"));
        JSONArray qs = j.getJSONArray("qs");
        int ix = new JSONArray(p.getString("el", "[]")).length(), rec = p.getInt("rec", 0);
        long pasado = Math.max(0, Math.min(MAX, System.currentTimeMillis() - j.getLong("t")));
        double s = pasado / 1000.0;
        String lin = j.getString("lin").replace("{o}", suma(j, "o", "ro", s)).replace("{p}", suma(j, "p", "rp", s)).replace("{s}", suma(j, "s", "rs", s));
        int n = j.getInt("n"), ola = Math.max(n, Math.min(j.getInt("tope"), n + (int) (s / 150)));
        lin = "⚔ " + j.getString("ola").replace("{n}", String.valueOf(ola)) + " · " + lin;
        boolean hay = ix < qs.length();
        JSONObject q = hay ? qs.getJSONObject(ix) : null;
        String t = hay ? q.getString("t") : j.getString("fin");
        Intent ab = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        PendingIntent abrir = PendingIntent.getActivity(c, 9, ab, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Bitmap f = BitmapFactory.decodeFile(foto(c).getPath());
        RemoteViews g = new RemoteViews(c.getPackageName(), R.layout.aviso_grande), m = new RemoteViews(c.getPackageName(), R.layout.aviso);
        g.setTextViewText(R.id.texto, t);
        g.setTextViewText(R.id.linea, lin);
        m.setTextViewText(R.id.texto, t);
        m.setTextViewText(R.id.linea, lin);
        if (f != null) g.setImageViewBitmap(R.id.foto, f);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : viejo(c);
        b.setSmallIcon(R.drawable.ic_aviso).setContentTitle(j.getString("tit")).setContentText(lin).setSubText(j.getString("tit")).setContentIntent(abrir)
            .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setColor(0xff17b8a6).setCategory(Notification.CATEGORY_STATUS).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setDeleteIntent(orden(c, "fuera", 5, 0)).setStyle(new Notification.DecoratedCustomViewStyle()).setCustomContentView(m).setCustomBigContentView(g);
        if (hay) {
            b.addAction(accion(q.getString("a"), orden(c, "a", 1, ix)));
            b.addAction(accion(q.getString("b"), orden(c, "b", 2, ix)));
        }
        if (rec < 12) b.addAction(accion(j.getString("rec") + (rec > 0 ? " ×" + rec : ""), orden(c, "rec", 3, 0)));
        c.getSystemService(NotificationManager.class).notify(ID, b.build());
        if (pasado >= MAX) c.getSystemService(AlarmManager.class).cancel(orden(c, "ver", 0, 0));
    }

    @SuppressWarnings("deprecation")
    static Notification.Builder viejo(Context c) { return new Notification.Builder(c).setPriority(Notification.PRIORITY_LOW); }

    static Notification.Action accion(String t, PendingIntent p) { return new Notification.Action.Builder(null, t, p).build(); }

    static String suma(JSONObject j, String k, String r, double s) { return String.valueOf(Math.round(Math.max(0, j.optDouble(k, 0) + j.optDouble(r, 0) * s))); }
}
