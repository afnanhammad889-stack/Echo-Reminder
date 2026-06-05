package com.example.ui

import android.content.Context
import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.data.AppDatabase
import com.example.data.Reminder
import com.example.data.ReminderRepository
import com.example.data.UserProfile
import com.example.utils.ReminderScheduler
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class ReminderViewModel(
    private val context: Context,
    private val repository: ReminderRepository
) : ViewModel() {

    // Login profile state
    val loggedInUser: StateFlow<UserProfile?> = repository.loggedInUserFlow.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = null
    )

    // Reminders state
    val allReminders: StateFlow<List<Reminder>> = repository.allReminders.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = emptyList()
    )

    // Auth screen feedback states
    val loginError = MutableStateFlow<String?>(null)
    val registerError = MutableStateFlow<String?>(null)

    init {
        // Run initial seed logic to create a default demonstration user if database is empty
        viewModelScope.launch {
            try {
                val demoUser = repository.findUserByUsername("demo")
                if (demoUser == null) {
                    val defaultProfile = UserProfile(
                        username = "demo",
                        email = "demo@example.com",
                        passwordHash = "123456", // simple hash
                        fullName = "Demo User",
                        isLoggedIn = false
                    )
                    repository.registerUser(defaultProfile)
                    
                    // Also seed some initial reminders if empty to assist demonstration
                    repository.addReminder(
                        Reminder(
                            title = "Welcome to Smart Reminders 🚀",
                            message = "Tap the '+' button down below to schedule your very first alert message!",
                            targetTime = System.currentTimeMillis() + 60 * 1000L, // 1 minute from now
                            repeatType = "NONE",
                            category = "General"
                        )
                    )
                    repository.addReminder(
                        Reminder(
                            title = "Submit Weekly Status Update",
                            message = "Automated recurrent ping for work schedules",
                            targetTime = System.currentTimeMillis() + 10 * 60 * 1000L, // 10 minutes from now
                            repeatType = "WEEKLY",
                            category = "Work"
                        )
                    )
                }
            } catch (e: Exception) {
                Log.e("ReminderViewModel", "Failed to seed demo values", e)
            }
        }
    }

    fun login(username: String, passwordEntered: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            loginError.value = null
            if (username.isBlank() || passwordEntered.isBlank()) {
                loginError.value = "Username and password cannot be empty"
                return@launch
            }
            val profile = repository.findUserByUsername(username)
            if (profile != null && profile.passwordHash == passwordEntered) {
                repository.loginUser(profile)
                onSuccess()
            } else {
                loginError.value = "Invalid username or password"
            }
        }
    }

    fun register(username: String, email: String, passwordEntered: String, fullName: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            registerError.value = null
            if (username.isBlank() || email.isBlank() || passwordEntered.isBlank() || fullName.isBlank()) {
                registerError.value = "All fields are required"
                return@launch
            }
            if (passwordEntered.length < 4) {
                registerError.value = "Password must be at least 4 characters long"
                return@launch
            }

            val existing = repository.findUserByUsername(username)
            if (existing != null) {
                registerError.value = "Username already exists"
                return@launch
            }

            val newProfile = UserProfile(
                username = username,
                email = email,
                passwordHash = passwordEntered,
                fullName = fullName,
                isLoggedIn = false
            )
            repository.registerUser(newProfile)
            // Auto login after registration
            repository.loginUser(newProfile)
            onSuccess()
        }
    }

    fun logout() {
        viewModelScope.launch {
            repository.logoutAll()
        }
    }

    // Reminder operations
    fun addReminder(
        title: String,
        message: String,
        targetTime: Long,
        repeatType: String,
        category: String,
        recipient: String? = null
    ) {
        viewModelScope.launch {
            val newReminder = Reminder(
                title = title.substringBefore('\n').trim(),
                message = message,
                targetTime = targetTime,
                repeatType = repeatType,
                category = category,
                recipient = recipient,
                isActive = true,
                isSent = false
            )
            repository.addReminder(newReminder)
        }
    }

    fun updateReminder(reminder: Reminder) {
        viewModelScope.launch {
            repository.updateReminder(reminder)
        }
    }

    fun deleteReminder(reminder: Reminder) {
        viewModelScope.launch {
            repository.deleteReminder(reminder)
        }
    }

    fun deleteReminderById(id: Int) {
        viewModelScope.launch {
            repository.deleteReminderById(id)
        }
    }

    fun sendImmediateTestNotification() {
        viewModelScope.launch {
            val testId = 99999
            val testReminder = Reminder(
                id = testId,
                title = "Test Scheduled Notification Triggered! ✅",
                message = "The alarm systems are active and listening perfectly.",
                targetTime = System.currentTimeMillis() + 1500L, // 1.5 seconds from now
                repeatType = "NONE",
                category = "General",
                isActive = true
            )
            // Schedule it immediately
            ReminderScheduler.scheduleReminder(context, testReminder)
        }
    }
}

class ViewModelFactory(
    private val context: Context,
    private val repository: ReminderRepository
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(ReminderViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return ReminderViewModel(context, repository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
