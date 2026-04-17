# student-life-planner 
# Student Life Planner Dashboard

This is my final project for my web development class. It is a simple dashboard that helps students manage their tasks, build daily habits, and track their goals all in one place.

---

## What the app does

The app has three main sections. The first section is a task manager where you can add new tasks, set a priority level (high, medium, or low), mark them as done, edit them, and delete them. You can also filter your tasks to see only the ones that are still active or only the ones you already finished.

The second section is a habit tracker. You can add any habit you want to build, like drinking water, studying, or exercising, and then check off each day of the week. A small progress bar shows how consistent you have been that week.

The third section is for daily goals. You can write a goal, set a deadline, and move a slider to show how far along you are.

Everything you add is saved automatically using localStorage, so your data stays even after you close or refresh the page. There is also a motivational quote at the top of the page that loads from an external API every time you open the app.

---

## What I used to build it

I used HTML to structure the page, CSS to style and layout everything, and vanilla JavaScript to make it all work. No frameworks or libraries were used, which was a requirement for this project.

---

## JavaScript concepts used in this project

I used DOM manipulation to create and update elements on the page without reloading it. I used event handling to respond to button clicks, checkbox changes, and keyboard input like pressing Enter to submit a form. I used forms to read user input and validate it before saving. I stored all data using localStorage with JSON so it persists between sessions. I also used async and await with fetch to call an external API and display a quote, with a try/catch block to handle any errors if the request fails.

---

## How to run it

Download all the files and open index.html in any browser. That is all you need. There is no install step and no server required.

---

## Project details

Owner: akin0104

Developer: irak0020

Course: Web Development Final Project

Due: April 17, 2026