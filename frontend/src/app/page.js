import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">

      {/* HEADER */}
      <header className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex items-center justify-between">

          {/* LOGO - SAME STYLE AS DASHBOARD */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-green-600 flex items-center justify-center shadow-sm">
              <LeafLogo />
            </div>

            <div>
              <p className="font-bold text-gray-900 leading-tight text-lg">
                SmartIrrigation
              </p>

              <p className="text-xs text-gray-500">
                Smart Irrigation Platform
              </p>
            </div>
          </Link>


          {/* NAVIGATION */}
          <nav className="flex items-center gap-8 text-sm">

            <a
              href="#features"
              className="text-gray-600 hover:text-green-600 transition-colors"
            >
              Features
            </a>

            <a
              href="#about"
              className="text-gray-600 hover:text-green-600 transition-colors"
            >
              About
            </a>

            <Link
              href="/login"
              className="text-gray-600 hover:text-green-600 transition-colors"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-colors shadow-sm"
            >
              Get Started
            </Link>

          </nav>
        </div>
      </header>


      {/* HERO */}
      <section className="bg-gradient-to-br from-green-50 via-white to-emerald-50">

        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-28">

          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* LEFT */}
            <div>

              <span className="inline-flex items-center gap-2 text-sm font-medium text-green-700 bg-green-100 border border-green-200 px-4 py-2 rounded-full mb-7">

                <span className="w-2 h-2 rounded-full bg-green-500" />

                AI-Powered Smart Farming

              </span>


              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">

                Smarter
                <br />

                <span className="text-green-600">
                  Watering.
                </span>

                <br />

                Healthier Crops.

              </h1>


              <p className="text-lg lg:text-xl text-gray-600 leading-relaxed max-w-xl mb-9">

                Make intelligent irrigation decisions using{" "}
                <strong className="text-gray-800">
                  weather, crop and field data.
                </strong>{" "}
                Reduce water waste while maintaining healthy crops.

              </p>


              {/* BUTTONS */}
              <div className="flex flex-col sm:flex-row gap-4">

                <Link
                  href="/register"
                  className="bg-green-600 text-white px-7 py-3.5 rounded-xl font-semibold text-center hover:bg-green-700 transition-colors shadow-md"
                >
                  Get Started →
                </Link>

                <Link
                  href="/login"
                  className="bg-white border border-gray-200 text-gray-800 px-7 py-3.5 rounded-xl font-semibold text-center hover:border-green-300 hover:text-green-700 transition-colors shadow-sm"
                >
                  I already have an account
                </Link>

              </div>


              {/* HIGHLIGHTS */}
              <div className="flex flex-wrap gap-8 mt-10">

                <div>
                  <p className="text-2xl font-bold text-green-600">
                    AI
                  </p>
                  <p className="text-sm text-gray-500">
                    Smart Predictions
                  </p>
                </div>

                <div>
                  <p className="text-2xl font-bold text-green-600">
                    24/7
                  </p>
                  <p className="text-sm text-gray-500">
                    Weather Monitoring
                  </p>
                </div>

                <div>
                  <p className="text-2xl font-bold text-green-600">
                    Smart
                  </p>
                  <p className="text-sm text-gray-500">
                    Water Management
                  </p>
                </div>

              </div>

            </div>


            {/* RIGHT SIDE */}
            <div className="relative">

              <div className="bg-white rounded-3xl border border-green-100 shadow-xl p-7">

                <div className="flex items-center justify-between mb-7">

                  <div>
                    <p className="text-sm text-gray-500">
                      AI Recommendation
                    </p>

                    <h2 className="text-2xl font-bold text-gray-900">
                      Smart Irrigation Analysis
                    </h2>
                  </div>

                  <div className="bg-green-100 text-green-700 px-3 py-2 rounded-full text-sm font-semibold">
                    96% Confidence
                  </div>

                </div>


                {/* RECOMMENDATION */}
                <div className="bg-green-50 border border-green-100 rounded-2xl p-6 mb-5">

                  <p className="text-sm text-gray-500 mb-2">
                    Recommended Action
                  </p>

                  <h3 className="text-2xl font-bold text-green-700 mb-5">
                    Irrigate Tomorrow Morning
                  </h3>

                  <div className="grid grid-cols-2 gap-5">

                    <div>
                      <p className="text-sm text-gray-500">
                        Best Time
                      </p>

                      <p className="font-bold text-gray-900">
                        6:00 AM - 8:00 AM
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">
                        Water Required
                      </p>

                      <p className="font-bold text-gray-900">
                        18 L/m²
                      </p>
                    </div>

                  </div>

                </div>


                {/* WEATHER / CROP CARDS */}
                <div className="grid grid-cols-2 gap-4">

                  <InfoCard
                    icon={<ThermometerIcon />}
                    title="Temperature"
                    value="26°C"
                  />

                  <InfoCard
                    icon={<HumidityIcon />}
                    title="Humidity"
                    value="84%"
                  />

                  <InfoCard
                    icon={<RainIcon />}
                    title="Rainfall"
                    value="0.12 mm"
                  />

                  <InfoCard
                    icon={<CropIcon />}
                    title="Crop Health"
                    value="Good"
                    green
                  />

                </div>

              </div>


              <div className="absolute -bottom-5 -right-5 w-28 h-28 bg-green-100 rounded-full -z-10" />

              <div className="absolute -top-5 -left-5 w-20 h-20 bg-emerald-100 rounded-full -z-10" />

            </div>

          </div>

        </div>

      </section>


      {/* FEATURES */}
      <section
        id="features"
        className="max-w-7xl mx-auto px-6 lg:px-10 py-20"
      >

        <div className="text-center mb-12">

          <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">
            Platform Features
          </p>

          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-2">
            Smarter irrigation decisions
          </h2>

          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
            Our platform combines agricultural, weather and field data
            to provide practical irrigation recommendations.
          </p>

        </div>


        <div className="grid md:grid-cols-3 gap-6">

          {/* AI */}
          <FeatureCard
            icon={<RobotIcon />}
            title="AI Predictions"
            description="Machine learning estimates irrigation requirements using crop and field data."
          />


          {/* WEATHER */}
          <FeatureCard
            icon={<CloudIcon />}
            title="Weather Intelligence"
            description="Weather information helps the system account for upcoming environmental conditions."
          />


          {/* WATER */}
          <FeatureCard
            icon={<DropletIcon />}
            title="Water Optimization"
            description="Get recommendations on when irrigation is needed and how much water to use."
          />

        </div>

      </section>


      {/* ABOUT */}
      <section
        id="about"
        className="bg-green-50 border-y border-green-100"
      >

        <div className="max-w-5xl mx-auto px-6 py-16 text-center">

          <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">
            About the Platform
          </p>

          <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-5">
            Making irrigation smarter with AI
          </h2>

          <p className="text-gray-600 max-w-3xl mx-auto leading-relaxed">
            SmartIrrigation helps farmers make better irrigation
            decisions by analyzing weather, crop and field information.
            The goal is simple: provide timely irrigation recommendations
            while reducing unnecessary water usage.
          </p>

        </div>

      </section>


      {/* FOOTER */}
      <footer className="border-t border-gray-100 bg-white">

        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-7 flex flex-col md:flex-row items-center justify-between gap-3">

          <div>
            <p className="font-semibold text-gray-900">
              SmartIrrigation
            </p>

            <p className="text-sm text-gray-500">
              Smart irrigation for smarter farming.
            </p>
          </div>

          <p className="text-sm text-gray-400">
            AI-powered agricultural decision support platform.
          </p>

        </div>

      </footer>

    </main>
  );
}


/* =========================================================
   FEATURE CARD
========================================================= */

function FeatureCard({ icon, title, description }) {
  return (
    <div className="border border-gray-100 rounded-2xl p-7 hover:border-green-200 hover:shadow-md transition-all">

      <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 mb-5">
        {icon}
      </div>

      <h3 className="text-xl font-semibold text-gray-900 mb-3">
        {title}
      </h3>

      <p className="text-gray-500 leading-relaxed">
        {description}
      </p>

    </div>
  );
}


/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({ icon, title, value, green }) {
  return (
    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">

      <div className="flex items-center gap-2 mb-2">

        <span className="text-green-600">
          {icon}
        </span>

        <p className="text-sm text-gray-500">
          {title}
        </p>

      </div>

      <p
        className={`text-2xl font-bold ${
          green ? "text-green-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>

    </div>
  );
}


/* =========================================================
   DASHBOARD-STYLE LOGO
========================================================= */

function LeafLogo() {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M25.5 5.5C18 5.8 11.4 8.2 8.2 13.2C5.9 16.8 6.7 21.4 10.2 23.3C13.8 25.2 18.1 23.5 20.3 20.1C22.5 16.8 22.4 12.8 25.5 5.5Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M7 26.5C10.3 20.8 14.3 17.3 20.2 14.7"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

    </svg>
  );
}


/* =========================================================
   AI ROBOT ICON
========================================================= */

function RobotIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <rect
        x="6"
        y="9"
        width="20"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />

      <path
        d="M16 5V9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <circle
        cx="12"
        cy="16"
        r="1.5"
        fill="currentColor"
      />

      <circle
        cx="20"
        cy="16"
        r="1.5"
        fill="currentColor"
      />

      <path
        d="M12 21H20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />

    </svg>
  );
}


/* =========================================================
   WEATHER CLOUD ICON
========================================================= */

function CloudIcon() {
  return (
    <svg
      width="31"
      height="31"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M8 23H24C26.2 23 28 21.2 28 19C28 16.9 26.4 15.2 24.3 15C23.7 11.6 20.7 9 17 9C13.3 9 10.3 11.6 9.7 15C7.6 15.2 6 16.9 6 19C6 21.2 7.8 23 10 23"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </svg>
  );
}


/* =========================================================
   WATER DROPLET ICON
========================================================= */

function DropletIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M16 4C16 4 8 13 8 19C8 23.4 11.6 27 16 27C20.4 27 24 23.4 24 19C24 13 16 4 16 4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M12 20C12.4 22.2 14 23.5 16 23.7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />

    </svg>
  );
}


/* =========================================================
   TEMPERATURE ICON
========================================================= */

function ThermometerIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M14 14.8V5C14 3.9 13.1 3 12 3C10.9 3 10 3.9 10 5V14.8C8.8 15.5 8 16.8 8 18.3C8 20.3 9.8 22 12 22C14.2 22 16 20.3 16 18.3C16 16.8 15.2 15.5 14 14.8Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />

      <path
        d="M12 7V18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

    </svg>
  );
}


/* =========================================================
   HUMIDITY ICON
========================================================= */

function HumidityIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M12 3C12 3 6 10.2 6 14.5C6 17.8 8.7 20 12 20C15.3 20 18 17.8 18 14.5C18 10.2 12 3 12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />

    </svg>
  );
}


/* =========================================================
   RAIN ICON
========================================================= */

function RainIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M7 15H17C19.2 15 21 13.2 21 11C21 8.9 19.4 7.2 17.3 7C16.7 4.7 14.6 3 12 3C8.9 3 6.4 5.3 6.1 8.3C4.3 8.7 3 10.2 3 12C3 13.7 4.3 15 6 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M8 18L7 21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M13 18L12 21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M18 18L17 21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

    </svg>
  );
}


/* =========================================================
   CROP ICON
========================================================= */

function CropIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M12 21V9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M12 13C8 13 5 10.5 5 7C8.5 7 11.5 8.5 12 13Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      <path
        d="M12 10C12.5 6 15.5 4 19 4C19 7.5 16 10 12 10Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

    </svg>
  );
}