package com.example

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.ViewModelProvider
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.example.data.AppDatabase
import com.example.data.ReminderRepository
import com.example.ui.ReminderViewModel
import com.example.ui.ViewModelFactory
import com.example.ui.screens.AddEditReminderScreen
import com.example.ui.screens.HomeScreen
import com.example.ui.screens.LoginScreen
import com.example.ui.screens.SettingsScreen
import com.example.ui.theme.MyApplicationTheme

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // 1. Initialize DB and Repository Sources
        val database = AppDatabase.getDatabase(applicationContext)
        val repository = ReminderRepository(
            context = applicationContext,
            reminderDao = database.reminderDao(),
            userProfileDao = database.userProfileDao()
        )

        // 2. Instantiate main ViewModel
        val factory = ViewModelFactory(applicationContext, repository)
        val viewModel = ViewModelProvider(this, factory)[ReminderViewModel::class.java]

        // 3. Request runtime notification permissions on Android 13+ (API 33+)
        requestNotificationPermission()

        setContent {
            MyApplicationTheme {
                val navController = rememberNavController()
                val loggedInUser by viewModel.loggedInUser.collectAsState()

                Scaffold(modifier = Modifier.fillMaxSize()) { innerPadding ->
                    NavHost(
                        navController = navController,
                        startDestination = "splash_checker",
                        modifier = Modifier.padding(innerPadding)
                    ) {
                        // Intermediate splash checker to redirect based on auth session status
                        composable("splash_checker") {
                            LaunchedEffect(loggedInUser) {
                                if (loggedInUser != null) {
                                    navController.navigate("home") {
                                        popUpTo("splash_checker") { inclusive = true }
                                    }
                                } else {
                                    navController.navigate("login") {
                                        popUpTo("splash_checker") { inclusive = true }
                                    }
                                }
                            }
                        }

                        // Authenticator screen
                        composable("login") {
                            LoginScreen(
                                viewModel = viewModel,
                                onLoginSuccess = {
                                    navController.navigate("home") {
                                        popUpTo("login") { inclusive = true }
                                    }
                                }
                            )
                        }

                        // Home Dash list screen
                        composable("home") {
                            HomeScreen(
                                viewModel = viewModel,
                                onAddReminderClick = {
                                    navController.navigate("add")
                                },
                                onSettingsClick = {
                                    navController.navigate("settings")
                                }
                            )
                        }

                        // Add Screen form
                        composable("add") {
                            AddEditReminderScreen(
                                viewModel = viewModel,
                                onBackClick = {
                                    navController.navigateUp()
                                }
                            )
                        }

                        // Notification verification profile screen
                        composable("settings") {
                            SettingsScreen(
                                viewModel = viewModel,
                                onBackClick = {
                                    navController.navigateUp()
                                },
                                onLogoutSuccess = {
                                    navController.navigate("login") {
                                        popUpTo("home") { inclusive = true }
                                    }
                                }
                            )
                        }
                    }
                }
            }
        }
    }

    private fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val permissionCheck = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            )
            if (permissionCheck != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    this,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    101
                )
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 101) {
            if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                Toast.makeText(this, "Notifications enabled successfully!", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(
                    this,
                    "Notification permissions denied. Schedule reminders may not show up.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}

// Dummy Composable to satisfy initial Roborazzi screenshot and Roboelectric layout unit tests
@androidx.compose.runtime.Composable
fun Greeting(name: String, modifier: Modifier = Modifier) {
    androidx.compose.material3.Text(text = "Hello $name!", modifier = modifier)
}
