package br.com.sauaudavel.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

/**
 * Desenha os widgets com os números que o app mandou. O app manda hoje e os 7 dias seguintes já calculados,
 * então a ofensiva vira o dia sozinha mesmo com o app fechado.
 */
public class Widgets {
    static final int ROXO = Color.parseColor("#6B35E8"), LILAS = Color.parseColor("#E8E0FC"), PRETO = Color.parseColor("#15111C"), ALERTA = Color.parseColor("#B65200");

    static void atualizarTodos(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, WidgetPequeno.class))) m.updateAppWidget(id, montar(c, false));
        for (int id : m.getAppWidgetIds(new ComponentName(c, WidgetMedio.class))) m.updateAppWidget(id, montar(c, true));
    }

    static RemoteViews montar(Context c, boolean medio) {
        JSONObject w;
        try { w = new JSONObject(Ponte.prefs(c).getString("widget", "{}")); } catch (Exception e) { w = new JSONObject(); }
        int passados = 0;
        try { passados = (int) ChronoUnit.DAYS.between(LocalDate.parse(w.optString("data")), LocalDate.now()); } catch (Exception ignorado) { }
        JSONArray dias = w.optJSONArray("dias");
        JSONObject dia = dias == null || dias.length() == 0 ? null : dias.optJSONObject(Math.max(0, Math.min(passados, dias.length() - 1)));
        int n = dia == null ? 0 : dia.optInt("n");
        boolean ok = dia != null && dia.optBoolean("ok"), hoje = passados == 0;
        int kcal = hoje ? w.optInt("kcal") : 0, meta = w.optInt("meta");

        RemoteViews v = new RemoteViews(c.getPackageName(), medio ? R.layout.widget_medio : R.layout.widget_pequeno);
        if (medio) {
            NumberFormat f = NumberFormat.getIntegerInstance(new Locale("pt", "BR"));
            String seguir = hoje ? w.optString("seguir") : "", of = "Ofensiva de " + n + (n == 1 ? " dia" : " dias");
            v.setImageViewBitmap(R.id.anel, anel(meta > 0 ? kcal / (float) meta : 0));
            v.setTextViewText(R.id.titulo, meta > 0 ? f.format(kcal) + " de " + f.format(meta) + " kcal" : "Abra o app para começar");
            v.setTextViewText(R.id.sub, seguir.isEmpty() ? of : of + ", a seguir: " + seguir);
            v.setImageViewBitmap(R.id.semana, semana(dia == null ? null : dia.optJSONArray("sem")));
        } else {
            v.setTextViewText(R.id.dias, String.valueOf(n));
            v.setTextViewText(R.id.rotulo, n == 1 ? "dia" : "dias");
            v.setImageViewResource(R.id.cao, ok ? R.drawable.cao_feliz : LocalTime.now().getHour() >= 18 ? R.drawable.cao_preocupado : R.drawable.cao_atento);
        }
        Intent abrir = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.raiz, PendingIntent.getActivity(c, 1, abrir, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        return v;
    }

    private static Bitmap anel(float r) {
        Bitmap b = Bitmap.createBitmap(270, 270, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        RectF q = new RectF(24, 24, 246, 246);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(30);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(LILAS);
        c.drawOval(q, p);
        p.setColor(r > 1.1f ? ALERTA : ROXO);
        if (r > 0) c.drawArc(q, -90, 360 * Math.min(1, r), false, p);
        p.setStyle(Paint.Style.FILL);
        p.setColor(PRETO);
        p.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        p.setTextSize(58);
        p.setTextAlign(Paint.Align.CENTER);
        c.drawText(Math.round(r * 100) + "%", 135, 155, p);
        return b;
    }

    /** 1 cumprido, 2 folga, 0 sem registro; começa na segunda. */
    private static Bitmap semana(JSONArray s) {
        Bitmap b = Bitmap.createBitmap(616, 130, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        for (int i = 0; i < 7; i++) {
            int e = s == null ? 0 : s.optInt(i);
            float x = 44 + i * 88, y = 38;
            p.setStyle(Paint.Style.FILL);
            p.setColor(e == 1 ? ROXO : LILAS);
            c.drawCircle(x, y, 34, p);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(7);
            p.setStrokeCap(Paint.Cap.ROUND);
            if (e == 1) {
                p.setColor(Color.WHITE);
                Path k = new Path();
                k.moveTo(x - 14, y + 1);
                k.lineTo(x - 4, y + 11);
                k.lineTo(x + 15, y - 10);
                c.drawPath(k, p);
            } else if (e == 2) {
                p.setColor(ROXO);
                c.drawLine(x - 11, y, x + 11, y, p);
            }
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.parseColor("#5D5668"));
            p.setTextSize(34);
            p.setTextAlign(Paint.Align.CENTER);
            c.drawText("STQQSSD".substring(i, i + 1), x, 118, p);
        }
        return b;
    }
}
