// Load theme immediately

(function(){

const savedTheme =
localStorage.getItem("theme") || "dark";

document.documentElement.setAttribute(
"data-theme",
savedTheme
);

})();

document.addEventListener(
"DOMContentLoaded",
() => {

const toggle =
document.getElementById(
"themeToggle"
);

if(!toggle) return;

const currentTheme =
document.documentElement.getAttribute("data-theme") || localStorage.getItem("theme") || "dark";

updateButton(currentTheme);

toggle.addEventListener(
"click",
() => {

const theme =
document.documentElement.getAttribute(
"data-theme"
);

const newTheme =
theme === "dark"
? "light"
: "dark";

document.documentElement.setAttribute(
"data-theme",
newTheme
);

localStorage.setItem(
"theme",
newTheme
);

updateButton(newTheme);

}
);

});

function updateButton(theme){

const btn =
document.getElementById(
"themeToggle"
);

if(!btn) return;

btn.innerHTML =
theme === "dark"
? "☀ Light"
: "🌙 Dark";

}
