// ==========================================
// SUPABASE CONFIGURATION
// ==========================================
// Replace these with your actual Supabase project credentials
const SUPABASE_URL = 'https://bfalnbzqqcyspnjsrwaa.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmYWxuYnpxcWN5c3BuanNyd2FhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcyNzE1NzQsImV4cCI6MjA5Mjg0NzU3NH0.8rMQMLMJQ7EagFbiGEdAc1v8qi7Ai4_Vnpke-fEjn0E';

// Initialize Supabase client
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// DOM ELEMENTS
// ==========================================
const studentForm = document.getElementById('student-form');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const studentsBody = document.getElementById('students-body');

// ==========================================
// STATE VARIABLES
// ==========================================
let students = []; // Array to hold the fetched students
let isEditing = false; // Flag to track if we are adding or editing

// ==========================================
// CRUD OPERATIONS
// ==========================================

// 1. Fetch all students from Supabase (READ)
async function fetchStudents() {
    try {
        const { data, error } = await supabaseClient
            .from('students')
            .select('*')
            .order('id', { ascending: true }); // Adjust sorting if needed

        if (error) {
            throw error;
        }

        students = data || [];
        renderStudents();
    } catch (error) {
        console.error('Error fetching students:', error.message);
        alert('Could not load students. Please check your Supabase credentials and table setup.');
    }
}

// 2. Add a new student to Supabase (CREATE)
async function addStudent(studentData) {
    try {
        const { error } = await supabaseClient
            .from('students')
            .insert([
                { 
                    name: studentData.name, 
                    email: studentData.email, 
                    age: parseInt(studentData.age, 10) 
                }
            ]);

        if (error) {
            throw error;
        }

        // Refresh the list and clear form on success
        fetchStudents();
        resetForm();
    } catch (error) {
        console.error('Error adding student:', error.message);
        alert('Failed to add student. Ensure your table structure matches requirements.');
    }
}

// 3. Update an existing student in Supabase (UPDATE)
async function updateStudent(id, studentData) {
    try {
        const { error } = await supabaseClient
            .from('students')
            .update({ 
                name: studentData.name, 
                email: studentData.email, 
                age: parseInt(studentData.age, 10) 
            })
            .eq('id', id);

        if (error) {
            throw error;
        }

        // Refresh the list and clear form on success
        fetchStudents();
        resetForm();
    } catch (error) {
        console.error('Error updating student:', error.message);
        alert('Failed to update student.');
    }
}

// 4. Delete a student from Supabase (DELETE)
async function deleteStudent(id) {
    // Confirm before deletion
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
        const { error } = await supabaseClient
            .from('students')
            .delete()
            .eq('id', id);

        if (error) {
            throw error;
        }

        // Refresh the list after deleting
        fetchStudents();
    } catch (error) {
        console.error('Error deleting student:', error.message);
        alert('Failed to delete student.');
    }
}

// ==========================================
// UI HANDLING
// ==========================================

// Render the students array to the HTML table
function renderStudents() {
    // Clear the current table body
    studentsBody.innerHTML = '';

    // Show empty state if no students
    if (students.length === 0) {
        studentsBody.innerHTML = `<tr><td colspan="4" class="empty-state">No students found. Add one above!</td></tr>`;
        return;
    }

    // Create a table row for each student
    students.forEach(student => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.age}</td>
            <td>
                <button class="edit-btn" onclick="editStudent('${student.id}')">Edit</button>
                <button class="delete-btn" onclick="deleteStudent('${student.id}')">Delete</button>
            </td>
        `;
        
        studentsBody.appendChild(row);
    });
}

// Populate the form with student data for editing
window.editStudent = function(id) {
    // Find the student in our local array
    const student = students.find(s => s.id === id);
    if (!student) return;

    // Fill form inputs
    studentIdInput.value = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    ageInput.value = student.age;

    // Update UI state to "Editing"
    isEditing = true;
    submitBtn.textContent = 'Update Student';
    cancelBtn.style.display = 'inline-block';
    
    // Scroll smoothly to the form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
};

// Expose deleteStudent to window so inline onclick handlers work
window.deleteStudent = deleteStudent;

// Reset the form back to "Add" state
function resetForm() {
    studentForm.reset();
    studentIdInput.value = '';
    isEditing = false;
    submitBtn.textContent = 'Save Student';
    cancelBtn.style.display = 'none';
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Handle form submission
studentForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevent the page from reloading

    const studentData = {
        name: nameInput.value,
        email: emailInput.value,
        age: ageInput.value
    };

    if (isEditing) {
        updateStudent(studentIdInput.value, studentData);
    } else {
        addStudent(studentData);
    }
});

// Handle cancel button click
cancelBtn.addEventListener('click', resetForm);

// ==========================================
// INITIALIZATION
// ==========================================

// Fetch and display students as soon as the page loads
document.addEventListener('DOMContentLoaded', fetchStudents);
