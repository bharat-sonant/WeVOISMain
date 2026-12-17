/*
  Shown while the app is loading, so that the user does not see a blank page. Called from index.html.
  - Choose city page (/portal-access): skeleton of the page. Sizes are same as portal-access.component.scss
  - Home page (/{city}/home): loader icon, at the same place as the loader of the home page
  This file is not compiled by Angular, so keep the code in plain old javascript (ES5).
*/
(function () {
    var MAX_TIME = 20000;
    var path = window.location.pathname;

    // Shows the html till isReady() is true, the page is changed or the time is over
    function show(css, html, isReady) {
        var element = document.createElement("div");
        element.innerHTML = "<style>" + css + "</style>" + html;
        document.body.appendChild(element);
        var startTime = Date.now();
        var timer = setInterval(function () {
            if (isReady() || window.location.pathname != path || Date.now() - startTime > MAX_TIME) {
                clearInterval(timer);
                document.body.removeChild(element);
            }
        }, 50);
    }

    // ===== Home page loader =====

    // Same name as shown in the loader of the home page
    function getCityName() {
        var city = localStorage.getItem("cityName") || "";
        try {
            JSON.parse(localStorage.getItem("cityList")).forEach(function (item) {
                if (item.city == city) {
                    city = item.cityName;
                }
            });
        } catch (e) { }
        return city.replace(/[&<>]/g, "");
    }

    function showHomeLoader() {
        // Design is same as .loaderClass of home.component.scss. Big screens have the 80px green sidebar on the left
        var css = ".start-loader { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 9000; background-color: #ebecf1; }"
            + ".start-loader .sl-back { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background-color: #000; opacity: 0.8; }"
            + ".start-loader .sl-text { position: absolute; left: 50%; top: 45%; width: 520px; margin-top: 15px; transform: translate(-50%, -50%); text-align: center; color: #fff; font: 400 18px/27px Montserrat, 'Helvetica Neue', Arial, sans-serif; }"
            + ".start-loader b { font-weight: 700; }"
            + ".start-loader .sl-wait { font-size: 24px; line-height: 36px; color: #0ba118; }"
            + "@media (min-width: 992px) { .start-loader { border-left: 80px solid #0ba118; } }";
        var html = '<div class="start-loader"><div class="sl-back"><span class="sl-text"><img src="/assets/img/loading.gif" width="70" alt=""><br><br>'
            + 'We are preparing system for <b>"' + getCityName() + '"</b> <br> <span class="sl-wait">Please wait...</span></span></div></div>';
        show(css, html, function () {
            var homeLoader = document.querySelector("app-home #divLoader");
            return homeLoader != null && getComputedStyle(homeLoader).display != "none";
        });
    }

    // ===== Choose city page skeleton =====

    // Number of cards is same as the cities of the user. All Jaipur zones are shown in one card on the page.
    function getCardCount() {
        var jaipurZones = ["jaipur-jagatpura", "jaipur-jhotwara", "jaipur-malviyanagar", "jaipur-mansarovar", "jaipur-murlipura", "jaipur-sanganer", "jaipur-vidhyadhar", "jaipur-civil-line", "jaipur-kishanpole"];
        var defaultCount = 12;
        try {
            var count = 0;
            var hasJaipurZone = false;
            JSON.parse(localStorage.getItem("accessCity")).forEach(function (item) {
                if (jaipurZones.indexOf(item.city) > -1) {
                    hasJaipurZone = true;
                } else if (item.city != "test" && item.city != "devtest") {
                    count++;
                }
            });
            return count + (hasJaipurZone ? 1 : 0) || defaultCount;
        } catch (e) {
            return defaultCount;
        }
    }

    function showCitySkeleton() {
        var css = ".city-skeleton { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 9000; display: flex; justify-content: center; align-items: center; background: #f0f0f0 url(/assets/images/aboutpage-06.jpg) no-repeat; background-size: cover; }"
            + ".city-skeleton * { box-sizing: border-box; }"
            + ".city-skeleton .sk-container { width: 1048px; min-height: 500px; background-color: #fff; border-radius: 10px; }"
            + ".city-skeleton .sk-header { height: 53px; padding: 15px 30px; border-radius: 10px 10px 0 0; box-shadow: 0 8px 20px 0 #0000000a; }"
            + ".city-skeleton .sk-list { display: flex; flex-wrap: wrap; gap: 10px; min-height: 100px; max-height: calc(95vh - 100px); overflow: hidden; padding: 15px 20px; }"
            + ".city-skeleton .sk-card { width: calc(100% / 6 - 9px); border: 1px solid lightgray; border-radius: 10px; overflow: hidden; }"
            + ".city-skeleton .sk-icon { height: 100px; display: flex; justify-content: center; align-items: center; }"
            + ".city-skeleton .sk-name { height: 27px; display: flex; justify-content: center; align-items: center; background-color: #f5f5f5; }"
            + ".city-skeleton .sk-back, .city-skeleton .sk-icon span, .city-skeleton .sk-name span { display: block; background: linear-gradient(90deg, #e4e4e4 25%, #f3f3f3 50%, #e4e4e4 75%); background-size: 200% 100%; animation: citySkeleton 1.4s linear infinite; }"
            + ".city-skeleton .sk-back { width: 18px; height: 18px; border-radius: 4px; }"
            + ".city-skeleton .sk-icon span { width: 60px; height: 60px; border-radius: 50%; }"
            + ".city-skeleton .sk-name span { width: 55%; height: 9px; border-radius: 5px; }"
            + "@keyframes citySkeleton { from { background-position: 200% 0; } to { background-position: -200% 0; } }"
            + "@media (max-width: 1197.98px) { .city-skeleton .sk-container { width: 900px; } .city-skeleton .sk-card { width: calc(100% / 5 - 8px); } }"
            + "@media (max-width: 997.98px) { .city-skeleton .sk-container { width: 90%; } .city-skeleton .sk-card { width: calc(100% / 4 - 8px); } }"
            + "@media (max-width: 767.98px) { .city-skeleton .sk-card { width: calc(100% / 2 - 5px); } }";
        var cards = "";
        for (var i = getCardCount(); i > 0; i--) {
            cards += '<div class="sk-card"><div class="sk-icon"><span></span></div><div class="sk-name"><span></span></div></div>';
        }
        var html = '<div class="city-skeleton"><div class="sk-container"><div class="sk-header"><span class="sk-back"></span></div><div class="sk-list">' + cards + "</div></div></div>";
        show(css, html, function () {
            return document.querySelector("app-portal-access .city-selection-group .login-box") != null;
        });
    }

    if (path == "/portal-access") {
        showCitySkeleton();
    } else if (/^\/[^\/]+\/home$/.test(path) && localStorage.getItem("loginStatus") == "Success") {
        showHomeLoader();
    }
})();
