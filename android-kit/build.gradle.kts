// Android part of the language kit. Apps include it as a Gradle module from a git submodule:
//   settings.gradle.kts:  include(":language-kit")
//                         project(":language-kit").projectDir = file("language-kit/android-kit")
// The app's root build.gradle.kts must declare the Android and Kotlin plugins (apply false), which
// every Compose app already does; this file uses them without versions.
plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.ecombuyer.languagekit"
    compileSdk = 36

    defaultConfig {
        minSdk = 23
        consumerProguardFiles("consumer-rules.pro")
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures { compose = true }
    lint {
        // Every kit text must exist in all 20 languages.
        error += "MissingTranslation"
    }
}

kotlin { jvmToolchain(17) }

dependencies {
    // Lowest versions the kit needs. The app's own (newer) versions win.
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation(platform("androidx.compose:compose-bom:2024.09.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-core")

    testImplementation("junit:junit:4.13.2")
}
