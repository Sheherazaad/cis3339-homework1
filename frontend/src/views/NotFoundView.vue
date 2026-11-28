<template>
  <section class="card not-found" aria-labelledby="not-found-heading">
    <h1 id="not-found-heading">Page not found</h1>
    <p>The page you are looking for does not exist.</p>
    <RouterLink :to="{ name: 'students' }" class="btn btn--primary">Go to Students</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  max-width: 32rem;
  margin: 2rem auto;
  text-align: center;
}

.not-found .btn {
  text-decoration: none;
}
</style>
