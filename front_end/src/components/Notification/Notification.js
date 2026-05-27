import React, { useState } from "react";
import "./Notification.css";
import logo from "../../assets/fed_net_logo.png";

function Notification() {
  // Sample event data
  const events = [
    {
      id: 1,
      title: "FL Summit 2025",
      date: "Jan 15, 2025",
      description: "A deep dive into the future of Federated Learning.",
    },
    {
      id: 2,
      title: "New Feature Release",
      date: "Mar 1, 2025",
      description: "Enhancing FL with advanced security measures.",
    },
    {
      id: 3,
      title: "New Feature Release",
      date: "Mar 25, 2025",
      description: "Announcing advanced analytics for FL performance.",
    },
    {
      id: 4,
      title: "Community Meetup",
      date: "Apr 10, 2025",
      description: "Open discussion with FL enthusiasts worldwide.",
    },
    {
      id: 5,
      title: "Edge Device Expo",
      date: "May 2, 2025",
      description: "Showcasing FL on IoT and mobile devices.",
    },
  ];

  // Track the current index (which card is in the center)
  const [currentIndex, setCurrentIndex] = useState(0);

  const goNext = () => {
    if (currentIndex < events.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  return (
    <div id="notification" className="fednet-carousel-container">
      <h2 className="fednet-carousel-title">
        _Events <span className="a">&</span> Notifications_
      </h2>
      <p className="subtitle">
        "Stay updated with the latest happenings, important announcements, and
        exclusive events. Be the first to explore new opportunities and
        innovations!"
      </p>

      <div className="fednet-cards-wrapper">
        {/* Left Arrow */}
        <button
          className="fednet-nav-arrow fednet-prev-arrow"
          onClick={goPrev}
          disabled={currentIndex === 0}
        >
          &#10094;
        </button>

        <div className="fednet-cards-container">
          {events.map((event, index) => {
            const diff = index - currentIndex;

            // Only show left(-1), center(0), right(1)

            // Positioning for side vs. center cards
            let translateX = diff * 200; // horizontal shift
            let scale = 0.9; // smaller side cards
            let zIndex = 1;
            let offsetY = 20; // slight vertical offset for side cards
            let rotateY = diff < 0 ? 4 : -4; // small rotation left or right

            if (diff === 0) {
              // Center card bigger & front
              translateX = 0;
              scale = 1.05;
              offsetY = 0;
              rotateY = 0;
              zIndex = 2;
            }

            return (
              <div
                key={event.id}
                className="fednet-carousel-card"
                style={{
                  transform: `
                    translateX(${translateX}px) 
                    translateY(${offsetY}px)
                    scale(${scale})
                    rotateY(${rotateY}deg)
                  `,
                  zIndex,
                }}
              >
                <h3>{event.title}</h3>
                <p className="fednet-event-date">{event.date}</p>
                <p className="fednet-event-description">{event.description}</p>
                <button className="fednet-learn-more-btn">Learn More</button>
              </div>
            );
          })}
        </div>

        {/* Right Arrow */}
        <button
          className="fednet-nav-arrow fednet-next-arrow"
          onClick={goNext}
          disabled={currentIndex === events.length - 1}
        >
          &#10095;
        </button>
      </div>
    </div>
  );
}

export default Notification;
