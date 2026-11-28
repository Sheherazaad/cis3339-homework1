<script setup>
const links = [
  { to: { name: 'students' }, label: 'Students' },
  { to: { name: 'courses' }, label: 'Courses' },
  { to: { name: 'enrollments' }, label: 'Enrollments' },
];
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <RouterLink :to="{ name: 'students' }" class="brand">
        <img src="/favicon.svg" alt="" width="32" height="32" />
        <span>
          <strong>Student Management</strong>
          <small>CIS 3339</small>
        </span>
      </RouterLink>

      <nav aria-label="Main navigation">
        <ul class="nav">
          <li v-for="link in links" :key="link.label">
            <RouterLink :to="link.to" class="nav__link" active-class="nav__link--active">
              {{ link.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-surface);
  border-bottom: 3px solid var(--color-primary);
  box-shadow: var(--shadow);
}

.app-header__inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0.75rem 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--color-text);
  text-decoration: none;
  border-radius: 6px;
}

.brand span {
  display: grid;
  line-height: 1.15;
}

.brand small {
  color: var(--color-muted);
}

.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.nav__link {
  display: block;
  padding: 0.5rem 0.9rem;
  border-radius: 8px;
  color: var(--color-text);
  font-weight: 600;
  text-decoration: none;
}

.nav__link:hover {
  background: #f0f2f5;
}

.nav__link--active {
  background: var(--color-primary-soft);
  color: var(--color-primary-dark);
}
</style>
