window.eda = {
  prefix: "EXAMPLE_EDA-",
  slides: ["1", "2", "3", "4", "5", "6"],
  currentSlide: null,
  nextSlide: null,
  prevSlide: null,
  get lastSlide() {
    return localStorage.getItem("lastSlide");
  },
  set lastSlide(slide) {
    localStorage.setItem("lastSlide", slide);
  },
  environment: "Browser", // Browser / Veeva
};

window.goToSlide = function (slide) {
  let target = slide.startsWith(eda.prefix) ? slide : eda.prefix + slide;

  if (eda.environment === "Browser") {
    const url = "../" + target + "/index.html";
    fetch(url, { method: "HEAD" }).then((result) => {
      if (result.status === 200) {
        eda.lastSlide = eda.currentSlide;
        document.location.href = url;
      }
    });
  } else if (eda.environment == "Veeva") {
    let args = arguments;
    args[0] = target + ".zip";
    com.veeva.clm.gotoSlide.apply(com.veeva.clm, args);
  }
};

window.gotoNextSlide = function () {
  const { nextSlide, currentSlide, slides } = eda;
  if (nextSlide != null) {
    console.debug("Going to next slide: ", nextSlide);
    goToSlide(nextSlide);
  } else if (currentSlide != null) {
    console.debug(
      "nextSlide is null, trying to get next slide by current slide..."
    );
    const index = slides.indexOf(currentSlide);
    if (index === -1 || index === slides.length - 1) {
      console.debug("No next slide found");
      return;
    }
    const nextIndex = index + 1;
    const nextSlide = slides[nextIndex];
    console.debug("Going to next slide: ", nextSlide);
    goToSlide(nextSlide);
  }
};

window.gotoPreviousSlide = function () {
  const { previousSlide, currentSlide, slides } = eda;
  if (previousSlide != null) {
    console.debug("Going to previous slide: ", previousSlide);
    goToSlide(previousSlide);
  } else if (currentSlide != null) {
    console.debug(
      "previousSlide is null, trying to get previous slide by current slide..."
    );
    const index = slides.indexOf(currentSlide);
    if (index === -1 || index === 0) {
      console.debug("No previous slide found");
      return;
    }
    const prevIndex = index - 1;
    const previousSlide = slides[prevIndex];
    console.debug("Going to previous slide: ", previousSlide);
    goToSlide(previousSlide);
  }
};

window.backToLastSlide = function () {
  const { lastSlide } = eda;
  if (lastSlide != null) {
    goToSlide(lastSlide);
  }
};

window.openExternalLink = function (url) {
  let a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

$(document).ready(() => {
  $("#container").swipe({
    swipe: function (event, direction) {
      switch (direction) {
        case null:
          event.target.click();
          break;
        case "left":
          gotoNextSlide();
          break;
        case "right":
          gotoPreviousSlide();
          break;
      }
    },
    threshold: 0,
  });

  $("[data-img]").each(function () {
    const element = $(this);
    const src = element.data("img");
    element.css({
      backgroundImage: `url(${src})`,
    });
    const img = new Image();
    img.onload = function () {
      element.css({ "aspect-ratio": `${img.width} / ${img.height}` });
    };
    img.src = src;
  });

  $("[data-href]").on("click", function () {
    const href = $(this).data("href");
    openExternalLink(href);
  });

  if ($(".ref-container").length > 0) {
    $(".icon-ref").on("touchend click", function () {
      $(".ref-container").show();

      $(".icon-ref").addClass("active");
    });
  } else {
    const iconElements = document.querySelectorAll(".bg-icon");
    iconElements.forEach((iconElement) => {
      const hasIconRef = iconElement.querySelector(".icon-ref") !== null;
      if (hasIconRef) {
        iconElement.classList.add("ref-disable");
      }
    });
  }

  $(".ref-close").on("touchend click", function (e) {
    $(".ref-container").hide();
    var ref = document.getElementById("ref");
    ref.classList.remove("active");
  });

  $("[data-delay]").each(function () {
    const $element = $(this);
    const ms = $element.data("delay");
    if (isNaN(ms)) return;
    setTimeout(() => $element.addClass("show"), +ms);
  });

});
