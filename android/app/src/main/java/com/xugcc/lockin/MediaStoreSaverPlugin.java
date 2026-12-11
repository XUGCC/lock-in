package com.xugcc.lockin;

import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * 原生文件保存插件：
 * 1. saveImage: 将 Base64 图片写入系统相册（Pictures/LOCK IN）
 * 2. saveJsonFile: 将 JSON 备份写入系统下载目录（Download/LOCK IN）
 */
@CapacitorPlugin(name = "MediaStoreSaver")
public class MediaStoreSaverPlugin extends Plugin {

    @PluginMethod
    public void saveImage(PluginCall call) {
        String data = call.getString("data");
        if (data == null || data.isEmpty()) {
            call.reject("data (base64) is required");
            return;
        }
        String mime = call.getString("mimeType", "image/jpeg");
        String fileName = call.getString("fileName", "lockin_" + System.currentTimeMillis() + ".jpg");

        int comma = data.indexOf(',');
        String raw = comma >= 0 ? data.substring(comma + 1) : data;

        try {
            byte[] bytes = Base64.decode(raw, Base64.DEFAULT);

            ContentValues values = new ContentValues();
            values.put(MediaStore.Images.Media.DISPLAY_NAME, fileName);
            values.put(MediaStore.Images.Media.MIME_TYPE, mime);
            values.put(MediaStore.Images.Media.DESCRIPTION, "LOCK IN Photo");

            Uri collection;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                collection = MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
                values.put(MediaStore.Images.Media.RELATIVE_PATH,
                        Environment.DIRECTORY_PICTURES + "/LOCK IN");
                values.put(MediaStore.Images.Media.IS_PENDING, 1);
            } else {
                collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
            }

            Uri item = getContext().getContentResolver().insert(collection, values);
            if (item == null) {
                call.reject("MediaStore insert failed");
                return;
            }

            try (OutputStream os = getContext().getContentResolver().openOutputStream(item)) {
                if (os == null) {
                    call.reject("openOutputStream returned null");
                    return;
                }
                os.write(bytes);
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues pending = new ContentValues();
                pending.put(MediaStore.Images.Media.IS_PENDING, 0);
                getContext().getContentResolver().update(item, pending, null, null);
            }

            JSObject result = new JSObject();
            result.put("uri", item.toString());
            call.resolve(result);
        } catch (Exception e) {
            call.reject(e.getMessage(), e);
        }
    }

    @PluginMethod
    public void saveJsonFile(PluginCall call) {
        String content = call.getString("content");
        if (content == null || content.isEmpty()) {
            call.reject("content is required");
            return;
        }
        String fileName = call.getString("fileName", "lock-in-backup.json");
        byte[] bytes = content.getBytes(StandardCharsets.UTF_8);

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                values.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                values.put(MediaStore.Downloads.RELATIVE_PATH,
                        Environment.DIRECTORY_DOWNLOADS + "/LOCK IN");
                values.put(MediaStore.Downloads.IS_PENDING, 1);

                Uri collection = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
                Uri item = getContext().getContentResolver().insert(collection, values);
                if (item == null) {
                    call.reject("MediaStore Downloads insert failed");
                    return;
                }
                try (OutputStream os = getContext().getContentResolver().openOutputStream(item)) {
                    if (os == null) {
                        call.reject("openOutputStream returned null");
                        return;
                    }
                    os.write(bytes);
                }
                ContentValues pending = new ContentValues();
                pending.put(MediaStore.Downloads.IS_PENDING, 0);
                getContext().getContentResolver().update(item, pending, null, null);

                JSObject result = new JSObject();
                result.put("uri", item.toString());
                result.put("path", "Download/LOCK IN/" + fileName);
                call.resolve(result);
            } else {
                File dir = new File(
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                        "LOCK IN");
                if (!dir.exists() && !dir.mkdirs()) {
                    call.reject("Failed to create Downloads/LOCK IN directory");
                    return;
                }
                File outFile = new File(dir, fileName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(bytes);
                }
                JSObject result = new JSObject();
                result.put("uri", Uri.fromFile(outFile).toString());
                result.put("path", outFile.getAbsolutePath());
                call.resolve(result);
            }
        } catch (Exception e) {
            call.reject(e.getMessage(), e);
        }
    }
}
