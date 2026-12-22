package br.com.sauaudavel.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.Scanner;

/** Tela única do app: as páginas vêm embutidas no APK e abrem sem internet. */
public class MainActivity extends Activity {

    static final String ORIGEM = "https://appassets.androidplatform.net";
    private static final int ESCOLHER_ARQUIVO = 1, PEDIR_CAMERA = 2;
    private WebView web;
    private ValueCallback<Uri[]> escolha;
    private PermissionRequest pedidoCamera;

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        web.setBackgroundColor(getColor(R.color.fundo));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Ponte(this), "AndroidPonte");

        WebViewAssetLoader arquivos = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return arquivos.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().startsWith(ORIGEM + "/assets/")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ignorado) { }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                boolean soCamera = Arrays.equals(r.getResources(), new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                if (!soCamera || !r.getOrigin().toString().startsWith(ORIGEM)) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { r.grant(r.getResources()); return; }
                if (pedidoCamera != null) pedidoCamera.deny();
                pedidoCamera = r;
                requestPermissions(new String[]{Manifest.permission.CAMERA}, PEDIR_CAMERA);
            }

            @Override
            public void onPermissionRequestCanceled(PermissionRequest r) {
                if (r == pedidoCamera) pedidoCamera = null;
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = cb;
                try {
                    startActivityForResult(p.createIntent(), ESCOLHER_ARQUIVO);
                } catch (Exception e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });

        setContentView(web);
        web.loadUrl(ORIGEM + "/assets/index.html");
        verificarAtualizacao();
    }

    @Override
    public void onRequestPermissionsResult(int pedido, String[] nomes, int[] respostas) {
        if (pedido != PEDIR_CAMERA || pedidoCamera == null) return;
        if (respostas.length > 0 && respostas[0] == PackageManager.PERMISSION_GRANTED) pedidoCamera.grant(pedidoCamera.getResources());
        else pedidoCamera.deny();
        pedidoCamera = null;
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        if (pedido == ESCOLHER_ARQUIVO && escolha != null) {
            escolha.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultado, dados));
            escolha = null;
            return;
        }
        super.onActivityResult(pedido, resultado, dados);
    }

    /** O app decide o que o voltar faz (fecha câmera, folha, treino); na tela inicial, sai. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.voltarApp&&voltarApp())", r -> { if (!"true".equals(r)) finish(); });
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        Widgets.atualizarTodos(this);
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Se houver um APK mais novo no servidor, oferece baixar (o Android pede para confirmar a instalação). */
    private void verificarAtualizacao() {
        if (BuildConfig.URL_SERVIDOR.isEmpty()) return;
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(BuildConfig.URL_SERVIDOR + "/versao").openConnection();
                c.setRequestProperty("x-chave", BuildConfig.CHAVE_APP);
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                if (c.getResponseCode() != 200) return;
                JSONObject j = new JSONObject(new Scanner(c.getInputStream(), "UTF-8").useDelimiter("\\A").next());
                if (j.optInt("versao", 0) <= BuildConfig.VERSION_CODE) return;
                Uri link = Uri.parse(BuildConfig.URL_SERVIDOR + "/baixar/" + BuildConfig.CHAVE_APP + "/sauaudavel.apk");
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    new AlertDialog.Builder(this)
                            .setTitle("Nova versão do sAUAUdável")
                            .setMessage("Baixe e instale por cima. Seu diário continua igual.")
                            .setPositiveButton("Atualizar", (d, w) -> { try { startActivity(new Intent(Intent.ACTION_VIEW, link)); } catch (Exception ignorado) { } })
                            .setNegativeButton("Depois", null)
                            .show();
                });
            } catch (Exception ignorado) { }
        }).start();
    }
}
