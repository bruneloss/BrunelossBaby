package br.com.nossocantinho.app;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.concurrent.TimeUnit;

/** Busca a casa de tempos em tempos para o widget ficar certo mesmo com o app fechado (ex.: virada do dia). */
public class AtualizaWidget extends Worker {

    public AtualizaWidget(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    @NonNull
    @Override
    public Result doWork() {
        Dados.buscar(getApplicationContext());
        Widgets.atualizarTodos(getApplicationContext());
        agendarTarde(getApplicationContext());
        return Result.success();
    }

    private static Constraints comInternet() {
        return new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
    }

    static void agendar(Context c) {
        PeriodicWorkRequest r = new PeriodicWorkRequest.Builder(AtualizaWidget.class, 1, TimeUnit.HOURS).setConstraints(comInternet()).build();
        WorkManager.getInstance(c).enqueueUniquePeriodicWork("widget", ExistingPeriodicWorkPolicy.KEEP, r);
        agendarTarde(c);
    }

    /** Atualiza o widget às 14h30 (hora em que o pet fica tristinho se ninguém abriu o app). */
    static void agendarTarde(Context c) {
        LocalDateTime agora = LocalDateTime.now(), alvo = agora.toLocalDate().atTime(LocalTime.of(14, 30, 30));
        if (!alvo.isAfter(agora)) alvo = alvo.plusDays(1);
        long espera = Duration.between(agora, alvo).toMillis();
        OneTimeWorkRequest r = new OneTimeWorkRequest.Builder(AtualizaWidget.class).setInitialDelay(espera, TimeUnit.MILLISECONDS).build();
        WorkManager.getInstance(c).enqueueUniqueWork("tarde", ExistingWorkPolicy.REPLACE, r);
    }

    static void agora(Context c) {
        WorkManager.getInstance(c).enqueue(new OneTimeWorkRequest.Builder(AtualizaWidget.class).setConstraints(comInternet()).build());
    }
}
