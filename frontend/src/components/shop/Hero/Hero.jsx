import React from "react";
import "./Hero.css";
import hand_icon from "@/assets/shop/hand_icon.png";
import arrow_icon from "@/assets/shop/arrow.png";
import hero_img from "@/assets/shop/hero_image.png";

const Hero = ({ scrollToNewCollections }) => {
  return (
    <div className="hero">
      <div className="hero-left">
        <h2>NEW ARRIVALS ONLY</h2>
        <div>
          <div className="hero-hand-icon">
            <p>new</p>
            <img className="hand-icon" src={hand_icon} alt="" />
          </div>
          <p>collections</p>
          <p>for everyone</p>
        </div>
        <div className="hero-lastest-btn" onClick={scrollToNewCollections}>
          <div>Latest Collection</div>
          <img src={arrow_icon} alt="" />
        </div>
      </div>
      <div className="hero-right">
        <img src={hero_img} alt="" />
      </div>
    </div>
  );
};

export default Hero;
