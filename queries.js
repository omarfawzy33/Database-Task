/**
 * Database lab — queries.js
 * ---------------------
 * Standalone script: connect to the same DB, run example aggregate SELECTs.
 * Run after you have submitted at least one CV via the web form:
 *   node queries.js
 *   npm run queries
 */

const { connectDb, getPool } = require('./db');

async function runQueries() {
  await connectDb();
  const pool = getPool();

  // —— QUERY 1: COUNT — how many courses per person (LEFT JOIN keeps people with 0 courses)
  console.log('\n── QUERY 1: Number of courses per person ──');

  const [courseCounts] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(c.idcourse) AS courseCount
    FROM person p
    LEFT JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    ORDER BY courseCount DESC
  `);

  courseCounts.forEach(row =>
    console.log(`  ${row.fName} ${row.lName} → ${row.courseCount} course(s)`)
  );

  // —— QUERY 2: only persons with more than 1 project
  console.log('\n── QUERY 2: Persons with more than 1 project ──');

  const [topPerson] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(pr.idproject) AS projectCount
    FROM person p
    INNER JOIN project pr ON pr.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING projectCount > 1
    ORDER BY projectCount DESC
  `);

  if (topPerson.length > 0) {
    topPerson.forEach(t =>
      console.log(`  ${t.fName} ${t.lName} — ${t.projectCount} project(s)`)
    );
  } else {
    console.log('  No data yet.');
  }

  // —— QUERY 3: DISTINCT — list unique countries in person table
  console.log('\n── QUERY 3: Unique countries ──');

  const [distinctCountries] = await pool.query(`
    SELECT DISTINCT country
    FROM person
    ORDER BY country ASC
  `);

  distinctCountries.forEach(row =>
    console.log(`  ${row.country || 'N/A'}`)
  );

  // —— QUERY 4: DELETE — remove persons with no city set
  // console.log('\n── QUERY 4: Delete persons with no city ──');

  // const [deleteResult] = await pool.query(`
  //   DELETE FROM person
  //   WHERE city IS NULL OR city = ''
  // `);

  // console.log(`  Deleted ${deleteResult.affectedRows} person(s) with no city.`);

// —— QUERY 5: UPDATE — update email for person with id = 1
console.log('\n── QUERY 5: Update email for person with id = 1 ──');

const [updateResult] = await pool.query(`
  UPDATE person p SET p.email = 'test@updated.com' where p.idperson = 1 ;
`);
console.log(`  Updated ${updateResult.affectedRows} person(s) email(s).`);


// ======================================== TASK =============================================================
// 6-  Show persons who are enrolled in more than 2 courses, display their full name and course count

console.log('\n Query 6: Person with more than 2 courses');

const [peosonCourse] = await pool.query( `
  select p.fName,p.lName, count(c.idcourse) as countC 
  from person p
  inner join course c on c.person_idperson = p.idperson 
  group by p.idperson 
  having countC > 2 
  order by countC desc 
`);
peosonCourse.forEach(row =>
    console.log(`  ${row.fName} ${row.lName} → ${row.courseCount} course(s)`)
  );

// 7-list each distinct country and the number of persons in it, only show countries with more than 2 persons

console.log('\n Query 7: country with more than 2 person');

const [countryPerson] = await pool.query(`
  select country , count(idperson) as perid 
  from person 
  group by country 
  having perid > 2 
`);
if (countryPerson.length > 0) {
  countryPerson.forEach(t =>
    console.log(`  ${t.country} — ${t.perid} person(s)`)
  );
} else {
  console.log('  No data yet.');
}



// 8- Update the email of all persons who have at least one project, set it to their firstName + lastName + '@company.com

console.log('\n Query 8: update the email');
const [updateEmail] = await pool.query(`
  update person 
  set email = concat(fName, lName, '@company.com') 
  where idperson in (
   select distinct person_idperson 
   from project
  );
`);
if (updateEmail.length > 0) {
  updateEmail.forEach(t =>
    console.log(`  Updated ${updateEmail.affectedRows} person(s) email(s).`)
  );
} else {
  console.log('  No data yet.');
}


// 9- Delete all courses that belong to persons from a specific country

console.log('\n Query 9: Delete courses');
const [deleteCourse] = await pool.query(`
  delete from course
  where person_idperson in (
    select idperson 
    from person
    where country = 'Egypt'
  );
`);

// 10- Show each country and the average number of languages spoken by persons from that country, only show countries where the average is more than 1

console.log('\n Query 10: Country and average number of languages');
const [countryAndAvg] = await pool.query(`
  select p.country , avg(lang.languageCount) as avgLang
  from person p
  join(
	  select person_idperson, count(idlanguage) as languageCount
    from language
    group by person_idperson
  ) lang on lang.person_idperson = p.idperson
  group by p.country
  having avglang > 1
`);
console.log(countryAndAvg);

  await pool.end();
}

runQueries().catch(err => console.error('Error:', err.message));