package com.example.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "reminders")
data class Reminder(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val title: String,
    val message: String,
    val targetTime: Long,
    val repeatType: String, // "NONE", "DAILY", "WEEKLY", "MONTHLY"
    val category: String,   // "General", "Work", "Personal", "Health", "Future Message"
    val isActive: Boolean = true,
    val isSent: Boolean = false,
    val recipient: String? = null, // Holds recipient name/number for future messaging
    val createdAt: Long = System.currentTimeMillis()
)
