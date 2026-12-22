package br.com.sauaudavel.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

import java.util.UUID;

/** O que as telas (JavaScript) podem pedir ao Android. */
public class Ponte {
    private final Activity tela;

    Ponte(Activity tela) { this.tela = tela; }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("sauaudavel", Context.MODE_PRIVATE); }

    /** Endereço do servidor de IA. O aparelho é um número sorteado, sem ligação com a pessoa. */
    @JavascriptInterface
    public String config() throws Exception {
        String id = prefs(tela).getString("aparelho", "");
        if (id.isEmpty()) {
            id = UUID.randomUUID().toString();
            prefs(tela).edit().putString("aparelho", id).apply();
        }
        return new JSONObject().put("api", BuildConfig.URL_SERVIDOR).put("chave", BuildConfig.CHAVE_APP).put("aparelho", id).toString();
    }

    @JavascriptInterface
    public void widget(String json) {
        prefs(tela).edit().putString("widget", json).apply();
        Widgets.atualizarTodos(tela);
    }

    /** Pede ao launcher para colocar o widget; devolve false se ele não aceita esse pedido. */
    @JavascriptInterface
    public boolean fixar(String tipo) {
        AppWidgetManager m = AppWidgetManager.getInstance(tela);
        return m.isRequestPinAppWidgetSupported()
                && m.requestPinAppWidget(new ComponentName(tela, "m".equals(tipo) ? WidgetMedio.class : WidgetPequeno.class), null, null);
    }

    /** Mantém a tela acesa durante o treino. */
    @JavascriptInterface
    public void acordado(boolean sim) {
        tela.runOnUiThread(() -> {
            if (sim) tela.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else tela.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    @JavascriptInterface
    public void vibrar() {
        Vibrator v = tela.getSystemService(Vibrator.class);
        if (v != null) v.vibrate(VibrationEffect.createOneShot(25, VibrationEffect.DEFAULT_AMPLITUDE));
    }

    @JavascriptInterface
    public void ajustes() {
        tela.startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", tela.getPackageName(), null)));
    }
}
