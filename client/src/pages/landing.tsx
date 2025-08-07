import { useState } from "react";
import { Button } from "@/components/ui/button";
import LoginModal from "@/components/login-modal";
import ContactForm from "@/components/contact-form";

export default function LandingPage() {
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <i className="fas fa-star text-2xl star-icon"></i>
                <span className="text-2xl font-bold text-gray-900">STAR Solutions</span>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => scrollToSection('home')}
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Home
              </button>
              <button 
                onClick={() => scrollToSection('about')}
                className="text-gray-700 hover:text-primary transition-colors"
              >
                About
              </button>
              <button 
                onClick={() => scrollToSection('services')}
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Services
              </button>
              <button 
                onClick={() => scrollToSection('contact')}
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Contact
              </button>
              <Button 
                onClick={() => setLoginModalOpen(true)}
                className="gradient-bg text-white font-medium hover:opacity-90"
              >
                Login
              </Button>
            </div>
            <button className="md:hidden">
              <i className="fas fa-bars text-gray-700 text-xl"></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="gradient-bg py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full floating-animation" style={{animationDelay: '0s'}}></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-white/10 rounded-full floating-animation" style={{animationDelay: '1s'}}></div>
          <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-white/10 rounded-full floating-animation" style={{animationDelay: '2s'}}></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
                Innovative{" "}
                <span className="rainbow-text">Software Solutions</span>
                {" "}for Modern Business
              </h1>
              <p className="text-xl text-white/90 mb-8 leading-relaxed">
                Empowering organizations with cutting-edge technology, seamless integrations, and enterprise-grade security solutions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => scrollToSection('contact')}
                  className="bg-white text-primary px-8 py-3 font-semibold hover:bg-gray-100"
                >
                  Get Started
                </Button>
                <Button 
                  onClick={() => scrollToSection('about')}
                  variant="outline"
                  className="border-2 border-white text-white px-8 py-3 font-semibold hover:bg-white hover:text-primary"
                >
                  Learn More
                </Button>
              </div>
            </div>
            <div className="hidden lg:block">
              {/* Modern dashboard mockup illustration */}
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl">
                <div className="bg-white rounded-lg shadow-lg p-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gradient-to-r from-primary to-purple-600 rounded w-3/4"></div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-16 bg-gray-100 rounded"></div>
                      <div className="h-16 bg-gray-100 rounded"></div>
                      <div className="h-16 bg-gray-100 rounded"></div>
                    </div>
                    <div className="h-2 bg-gray-100 rounded w-full"></div>
                    <div className="h-2 bg-gray-100 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose STAR Solutions?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We deliver enterprise-grade software solutions with seamless Active Directory integration, 
              advanced ticketing systems, and role-based access control.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-shield-alt text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Enterprise Security</h3>
              <p className="text-gray-600">
                Active Directory integration with role-based access control and advanced security protocols.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-headset text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Advanced Ticketing</h3>
              <p className="text-gray-600">
                Seamless Zammad integration for comprehensive customer support and internal ticket management.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-cogs text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Custom Solutions</h3>
              <p className="text-gray-600">
                Tailored software solutions designed to meet your specific business requirements and workflows.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-xl text-gray-600">
              Comprehensive software solutions for enterprise environments
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <i className="fas fa-users-cog text-3xl text-primary mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Identity Management</h3>
              <p className="text-gray-600">Seamless Active Directory integration with single sign-on capabilities.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <i className="fas fa-ticket-alt text-3xl text-primary mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Support Ticketing</h3>
              <p className="text-gray-600">Advanced Zammad-based ticketing system for customer and internal support.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <i className="fas fa-shield-virus text-3xl text-primary mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Security Monitoring</h3>
              <p className="text-gray-600">Comprehensive security monitoring with Wazuh and fleet management.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <i className="fas fa-code-branch text-3xl text-primary mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">DevOps Tools</h3>
              <p className="text-gray-600">Git hosting, container management, and CI/CD pipeline solutions.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <i className="fas fa-envelope text-3xl text-primary mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Communication</h3>
              <p className="text-gray-600">Enterprise email and collaboration platforms for seamless teamwork.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <i className="fas fa-chart-line text-3xl text-primary mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Network Monitoring</h3>
              <p className="text-gray-600">Real-time network monitoring and performance optimization tools.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Get in Touch</h2>
            <p className="text-xl text-gray-600">
              Ready to transform your business with our solutions? Contact us today.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Contact Information */}
            <div className="lg:col-span-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h3>
              
              <div className="space-y-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-start">
                    <i className="fas fa-map-marker-alt text-primary text-xl mr-3 mt-1"></i>
                    <div>
                      <h4 className="font-medium text-gray-900">Our Office</h4>
                      <p className="text-gray-600 mt-1">
                        123 Tech Avenue<br />
                        Suite 456<br />
                        Vancouver, BC V6B 4Y8<br />
                        Canada
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-start">
                    <i className="fas fa-phone text-primary text-xl mr-3 mt-1"></i>
                    <div>
                      <h4 className="font-medium text-gray-900">Phone</h4>
                      <p className="text-gray-600 mt-1">
                        +1 (604) 555-1234<br />
                        Monday - Friday, 9am - 5pm PST
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-start">
                    <i className="fas fa-envelope text-primary text-xl mr-3 mt-1"></i>
                    <div>
                      <h4 className="font-medium text-gray-900">Email</h4>
                      <p className="text-gray-600 mt-1">
                        info@starsolutions.ca<br />
                        support@starsolutions.ca
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <i className="fas fa-star text-2xl star-icon"></i>
              <h3 className="text-2xl font-bold">STAR Solutions</h3>
            </div>
            <p className="text-gray-400 mb-6">Creating innovative software solutions that drive business success.</p>
            <div className="flex justify-center space-x-6">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <i className="fab fa-linkedin text-xl"></i>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <i className="fab fa-twitter text-xl"></i>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <i className="fab fa-github text-xl"></i>
              </a>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-800 text-sm text-gray-400">
              <p>&copy; 2024 STAR Solutions. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>

      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </div>
  );
}
