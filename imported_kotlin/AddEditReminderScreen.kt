package com.example.ui.screens

import android.app.DatePickerDialog
import android.app.TimePickerDialog
import android.widget.DatePicker
import android.widget.TimePicker
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.ReminderViewModel
import java.text.SimpleDateFormat
import java.util.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddEditReminderScreen(
    viewModel: ReminderViewModel,
    onBackClick: () -> Unit
) {
    val context = LocalContext.current
    
    var title by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("General") }
    var recipient by remember { mutableStateOf("") }
    var selectedRepeatType by remember { mutableStateOf("NONE") }

    val categories = listOf("General", "Work", "Personal", "Health", "Future Message")
    val repeatOptions = listOf(
        "NONE" to "One-time",
        "DAILY" to "Daily",
        "WEEKLY" to "Weekly",
        "MONTHLY" to "Monthly"
    )

    // Calendar state matching current time or future scheduling target
    val calendar = remember { Calendar.getInstance().apply { add(Calendar.MINUTE, 5) } } // Default to 5 minutes into future
    
    var scheduledEpoch by remember { mutableStateOf(calendar.timeInMillis) }
    var dateString by remember { mutableStateOf(SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(calendar.time)) }
    var timeString by remember { mutableStateOf(SimpleDateFormat("hh:mm a", Locale.getDefault()).format(calendar.time)) }

    var isTimeInPastWarning by remember { mutableStateOf(false) }
    var validationErrorString by remember { mutableStateOf<String?>(null) }

    // Re-verify if target timing is before current epoch
    fun recheckPastWarning() {
        isTimeInPastWarning = scheduledEpoch < System.currentTimeMillis()
    }

    // Launch standard Hardware Date Picker Dialog
    val datePickerDialog = DatePickerDialog(
        context,
        { _: DatePicker, year: Int, month: Int, dayOfMonth: Int ->
            calendar.set(Calendar.YEAR, year)
            calendar.set(Calendar.MONTH, month)
            calendar.set(Calendar.DAY_OF_MONTH, dayOfMonth)
            scheduledEpoch = calendar.timeInMillis
            dateString = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(calendar.time)
            recheckPastWarning()
        },
        calendar.get(Calendar.YEAR),
        calendar.get(Calendar.MONTH),
        calendar.get(Calendar.DAY_OF_MONTH)
    )

    // Launch standard Hardware Time Picker Dialog
    val timePickerDialog = TimePickerDialog(
        context,
        { _: TimePicker, hourOfDay: Int, minute: Int ->
            calendar.set(Calendar.HOUR_OF_DAY, hourOfDay)
            calendar.set(Calendar.MINUTE, minute)
            calendar.set(Calendar.SECOND, 0)
            scheduledEpoch = calendar.timeInMillis
            timeString = SimpleDateFormat("hh:mm a", Locale.getDefault()).format(calendar.time)
            recheckPastWarning()
        },
        calendar.get(Calendar.HOUR_OF_DAY),
        calendar.get(Calendar.MINUTE),
        false
    )

    // Run trigger verification check whenever parameters change
    LaunchedEffect(scheduledEpoch) {
        recheckPastWarning()
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { 
                    Text(
                        "Schedule Action", 
                        fontWeight = FontWeight.Medium,
                        fontSize = 20.sp,
                        color = Color(0xFF1D1B20)
                    ) 
                },
                navigationIcon = {
                    IconButton(onClick = onBackClick) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack, 
                            contentDescription = "Back",
                            tint = Color(0xFF1D1B20)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFFFEF7FF)
                )
            )
        },
        containerColor = Color(0xFFFEF7FF)
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentAlignment = Alignment.TopCenter
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 600.dp)
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                
                // ValidationError Banner Alert
                if (validationErrorString != null) {
                    Surface(
                        color = MaterialTheme.colorScheme.errorContainer,
                        shape = RoundedCornerShape(28.dp),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.2f))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.Warning,
                                contentDescription = "Alert Error",
                                tint = MaterialTheme.colorScheme.error
                            )
                            Spacer(modifier = Modifier.width(10.dp))
                            Text(
                                text = validationErrorString!!,
                                color = MaterialTheme.colorScheme.onErrorContainer,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                // Past Time Warning Display Panel
                AnimatedVisibility(
                    visible = isTimeInPastWarning,
                    enter = fadeIn() + expandVertically(),
                    exit = fadeOut() + shrinkVertically()
                ) {
                    Surface(
                        color = Color(0xFFE8DEF8),
                        shape = RoundedCornerShape(28.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.AccessTimeFilled,
                                contentDescription = "Warning",
                                tint = Color(0xFF21005D)
                            )
                            Spacer(modifier = Modifier.width(10.dp))
                            Text(
                                text = "Warning: The selected time has already passed. It will trigger immediately.",
                                color = Color(0xFF21005D),
                                fontSize = 12.sp,
                                lineHeight = 16.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                // Title Field
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Alarm Title") },
                    placeholder = { Text("e.g. Daily Vitamins, Work Report") },
                    singleLine = true,
                    shape = RoundedCornerShape(28.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedBorderColor = Color(0xFF6750A4),
                        unfocusedBorderColor = Color(0xFFE7E0EC),
                        focusedLabelColor = Color(0xFF6750A4),
                        unfocusedLabelColor = Color(0xFF49454F)
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("add_reminder_title_input")
                )

                // Message / Body Field
                OutlinedTextField(
                    value = message,
                    onValueChange = { message = it },
                    label = { Text("Reminder Message / Body") },
                    placeholder = { Text("Write what you want the notification to say...") },
                    minLines = 3,
                    shape = RoundedCornerShape(24.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedBorderColor = Color(0xFF6750A4),
                        unfocusedBorderColor = Color(0xFFE7E0EC),
                        focusedLabelColor = Color(0xFF6750A4),
                        unfocusedLabelColor = Color(0xFF49454F)
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("add_reminder_body_input")
                )

                // Dynamic Category selector
                Text(
                    text = "SELECT CATEGORY",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF49454F),
                    letterSpacing = 1.5.sp,
                    modifier = Modifier.padding(start = 4.dp, top = 4.dp)
                )

                // Rounded Chip selector for categories
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        categories.take(3).forEach { cat ->
                            val isSelected = cat == selectedCategory
                            FilterChip(
                                selected = isSelected,
                                onClick = { selectedCategory = cat },
                                label = { Text(cat) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = Color(0xFFEADDFF),
                                    selectedLabelColor = Color(0xFF21005D),
                                    containerColor = Color.White,
                                    labelColor = Color(0xFF49454F)
                                ),
                                shape = RoundedCornerShape(28.dp),
                                border = FilterChipDefaults.filterChipBorder(
                                    selected = isSelected,
                                    enabled = true,
                                    borderColor = Color(0xFFE7E0EC),
                                    selectedBorderColor = Color(0xFF6750A4)
                                )
                            )
                        }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        categories.drop(3).forEach { cat ->
                            val isSelected = cat == selectedCategory
                            FilterChip(
                                selected = isSelected,
                                onClick = { selectedCategory = cat },
                                label = { Text(cat) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = Color(0xFFEADDFF),
                                    selectedLabelColor = Color(0xFF21005D),
                                    containerColor = Color.White,
                                    labelColor = Color(0xFF49454F)
                                ),
                                shape = RoundedCornerShape(28.dp),
                                border = FilterChipDefaults.filterChipBorder(
                                    selected = isSelected,
                                    enabled = true,
                                    borderColor = Color(0xFFE7E0EC),
                                    selectedBorderColor = Color(0xFF6750A4)
                                )
                            )
                        }
                    }
                }

                // Context-Dependent Recipient Input: Visible only when choosing Future Message
                AnimatedVisibility(
                    visible = selectedCategory == "Future Message",
                    enter = fadeIn() + expandVertically(),
                    exit = fadeOut() + shrinkVertically()
                ) {
                    OutlinedTextField(
                        value = recipient,
                        onValueChange = { recipient = it },
                        label = { Text("Recipient Name or Phone") },
                        placeholder = { Text("e.g. +1 555-0199 or Sarah") },
                        singleLine = true,
                        leadingIcon = { Icon(Icons.Default.Phone, "Phone icon", tint = Color(0xFF49454F)) },
                        shape = RoundedCornerShape(28.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color.White,
                            unfocusedContainerColor = Color.White,
                            focusedBorderColor = Color(0xFF6750A4),
                            unfocusedBorderColor = Color(0xFFE7E0EC),
                            focusedLabelColor = Color(0xFF6750A4),
                            unfocusedLabelColor = Color(0xFF49454F)
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("add_reminder_recipient_input")
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))

                // Date and Time Scheduler Inputs
                Text(
                    text = "SCHEDULE TIME & DATE",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF49454F),
                    letterSpacing = 1.5.sp,
                    modifier = Modifier.padding(start = 4.dp)
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // Outlined Date trigger button
                    Button(
                        onClick = { datePickerDialog.show() },
                        shape = RoundedCornerShape(28.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFE8DEF8),
                            contentColor = Color(0xFF21005D)
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("date_picker_trigger")
                    ) {
                        Icon(Icons.Default.CalendarMonth, "DatePicker Icon")
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(text = dateString, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }

                    // Outlined Time trigger button
                    Button(
                        onClick = { timePickerDialog.show() },
                        shape = RoundedCornerShape(28.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFE8DEF8),
                            contentColor = Color(0xFF21005D)
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("time_picker_trigger")
                    ) {
                        Icon(Icons.Default.Schedule, "TimePicker Icon")
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(text = timeString, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }
                }

                Spacer(modifier = Modifier.height(4.dp))

                // Repeat Configuration options
                Text(
                    text = "REPEAT OPTIONS",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF49454F),
                    letterSpacing = 1.5.sp,
                    modifier = Modifier.padding(start = 4.dp)
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    repeatOptions.forEach { (optionCode, optionLabel) ->
                        val isSelected = optionCode == selectedRepeatType
                        Button(
                            onClick = { selectedRepeatType = optionCode },
                            shape = RoundedCornerShape(28.dp),
                            border = BorderStroke(1.dp, if (isSelected) Color.Transparent else Color(0xFFE7E0EC)),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isSelected) Color(0xFFEADDFF) else Color.White,
                                contentColor = if (isSelected) Color(0xFF21005D) else Color(0xFF49454F)
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .height(40.dp)
                                .testTag("repeat_option_$optionCode")
                        ) {
                            Text(text = optionLabel, fontSize = 11.sp, maxLines = 1, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Primary Create/Save Action trigger button
                Button(
                    onClick = {
                        validationErrorString = null
                        if (title.isBlank()) {
                            validationErrorString = "Title cannot be empty!"
                            return@Button
                        }
                        if (message.isBlank()) {
                            validationErrorString = "Message description cannot be empty!"
                            return@Button
                        }
                        if (selectedCategory == "Future Message" && recipient.isBlank()) {
                            validationErrorString = "Please supply a Recipient Name or Phone Coordinate!"
                            return@Button
                        }

                        // Store into ViewModel DB
                        val finalRecipient = if (selectedCategory == "Future Message") recipient else null
                        viewModel.addReminder(
                            title = title,
                            message = message,
                            targetTime = scheduledEpoch,
                            repeatType = selectedRepeatType,
                            category = selectedCategory,
                            recipient = finalRecipient
                        )
                        onBackClick() // exit screen
                    },
                    shape = RoundedCornerShape(28.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFF6750A4),
                        contentColor = Color.White
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .testTag("save_reminder_button")
                ) {
                    Icon(Icons.Default.AlarmOn, "Save Icon")
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Confirm Schedule",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Spacer(modifier = Modifier.height(32.dp))
            }
        }
    }
}
