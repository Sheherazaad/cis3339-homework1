import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { studentsApi } from '@/services/api';
import { useEnrollmentStore } from './enrollments';

const byName = (a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId);

export const useStudentStore = defineStore('students', () => {
  const students = ref([]); // every student (used by the Students table and enrollment selects)
  const searchResults = ref([]);
  const activeSearch = ref('');
  const loading = ref(false);
  const error = ref('');
  const loaded = ref(false);

  const isSearching = computed(() => activeSearch.value !== '');
  const displayedStudents = computed(() => (isSearching.value ? searchResults.value : students.value));
  const studentOptions = computed(() =>
    students.value.map((student) => ({ value: student.studentId, label: `${student.name} (${student.studentId})` }))
  );

  async function fetchStudents() {
    loading.value = true;
    error.value = '';
    try {
      students.value = await studentsApi.list();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function searchStudents(term) {
    const search = term.trim();
    if (!search) {
      clearSearch();
      return [];
    }
    loading.value = true;
    error.value = '';
    try {
      searchResults.value = await studentsApi.list(search);
      activeSearch.value = search;
      return searchResults.value;
    } catch (err) {
      error.value = err.message;
      return [];
    } finally {
      loading.value = false;
    }
  }

  function clearSearch() {
    activeSearch.value = '';
    searchResults.value = [];
    error.value = '';
  }

  async function addStudent(payload) {
    const result = await studentsApi.create(payload);
    students.value = [...students.value, result.student].sort(byName);
    return result;
  }

  async function deleteStudent(studentId) {
    const result = await studentsApi.remove(studentId);
    students.value = students.value.filter((student) => student.studentId !== studentId);
    searchResults.value = searchResults.value.filter((student) => student.studentId !== studentId);
    useEnrollmentStore().removeStudentFromRoster(studentId);
    return result;
  }

  return {
    students,
    searchResults,
    activeSearch,
    loading,
    error,
    loaded,
    isSearching,
    displayedStudents,
    studentOptions,
    fetchStudents,
    searchStudents,
    clearSearch,
    addStudent,
    deleteStudent,
  };
});
