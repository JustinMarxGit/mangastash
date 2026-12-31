// The Android plugin compiles Kotlin itself; this gives it the Kotlin version Mihon is built with
buildscript {
    dependencies { classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:2.4.10") }
}

plugins {
    id("com.android.application") version "9.5.3"
}

// Mihon reads the part before the last dot as the library version, so it must stay "1.6"
val libVersion = "1.6"
val release = 1

android {
    namespace = "eu.kanade.tachiyomi.extension.all.mangastash"
    compileSdk = 36
    defaultConfig {
        applicationId = "eu.kanade.tachiyomi.extension.all.mangastash"
        minSdk = 26
        targetSdk = 36
        versionCode = release
        versionName = "$libVersion.$release"
        manifestPlaceholders["libVersion"] = libVersion
    }
    // The release key lives outside the project: MANGASTASH_KEYSTORE, _KEYSTORE_PASSWORD, _KEY_ALIAS
    val keystore = System.getenv("MANGASTASH_KEYSTORE")
    if (keystore != null) {
        signingConfigs.create("release") {
            storeFile = file(keystore)
            storePassword = System.getenv("MANGASTASH_KEYSTORE_PASSWORD")
            keyAlias = System.getenv("MANGASTASH_KEY_ALIAS")
            keyPassword = System.getenv("MANGASTASH_KEYSTORE_PASSWORD")
        }
        buildTypes.getByName("release").signingConfig = signingConfigs.getByName("release")
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    dependenciesInfo.includeInApk = false
}

// Everything here is part of Mihon itself, so it is only needed to compile
dependencies {
    compileOnly("com.github.mihonapp:tachiyomix:1.6.0")
    compileOnly("org.jetbrains.kotlin:kotlin-stdlib:2.4.10")
    compileOnly("com.squareup.okhttp3:okhttp:5.4.0")
    compileOnly("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
    compileOnly("org.jetbrains.kotlinx:kotlinx-serialization-json:1.11.0")
    compileOnly("com.github.null2264.injekt:injekt-core:4135455a2a")
}
