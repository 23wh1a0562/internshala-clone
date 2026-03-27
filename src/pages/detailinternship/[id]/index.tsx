import { selectuser } from "@/Feature/Userslice";
import axios from "axios";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const Index = () => {
  const router = useRouter();
  const { id } = router.query;

  const [internshipData, setinternship] = useState<any>(null);
  const [availability, setAvailability] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

  const user = useSelector(selectuser);

  useEffect(() => {
  if (!id) return;

  const fetchdata = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/internships/${id}`
      );
      setinternship(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  fetchdata();
}, [id]);

  if (!internshipData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const handlesubmitapplication = async () => {
    if (!coverLetter.trim()) {
      toast.error("Please write a cover letter");
      return;
    }

    if (!availability) {
      toast.error("Please select your availability");
      return;
    }

    try {
      const applicationdata = {
        category: internshipData.category,
        company: internshipData.company,
        coverLetter,
        user,
        Application: id,
        availability,
      };

      await axios.post(
        "http://localhost:5000/api/application",
        applicationdata
      );

      toast.success("Application submitted successfully");
      router.push("/internship");
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit application");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">

        {/* Header */}
        <div className="p-6 border-b">

          <div className="flex items-center space-x-2 text-blue-600 mb-4">
            <ArrowUpRight className="h-5 w-5" />
            <span className="font-medium">Actively Hiring</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {internshipData.title}
          </h1>

          <p className="text-lg text-gray-600 mb-4">
            {internshipData.company}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="flex items-center space-x-2 text-gray-600">
              <MapPin className="h-5 w-5" />
              <span>{internshipData.location}</span>
            </div>

            <div className="flex items-center space-x-2 text-gray-600">
              <DollarSign className="h-5 w-5" />
              <span>{internshipData.stipend}</span>
            </div>

            <div className="flex items-center space-x-2 text-gray-600">
              <Calendar className="h-5 w-5" />
              <span>{internshipData.startDate}</span>
            </div>

          </div>

          <div className="mt-4 flex items-center space-x-2">
            <Clock className="h-4 w-4 text-green-500" />
            <span className="text-green-500 text-sm">
              Posted recently
            </span>
          </div>

        </div>

        {/* About Company */}
        <div className="p-6 border-b">

          <h2 className="text-xl font-bold mb-4">
            About {internshipData.company}
          </h2>

          <p className="text-gray-600">
            {internshipData.aboutCompany}
          </p>

        </div>

        {/* Internship Details */}
        <div className="p-6 border-b">

          <h2 className="text-xl font-bold mb-4">
            About the Internship
          </h2>

          <p className="text-gray-600 mb-6">
            {internshipData.aboutInternship}
          </p>

          <h3 className="font-semibold mb-2">
            Who can apply
          </h3>

          <p className="text-gray-600 mb-6">
            {internshipData.whoCanApply}
          </p>

          <h3 className="font-semibold mb-2">
            Perks
          </h3>

          <p className="text-gray-600 mb-6">
            {internshipData.perks}
          </p>

          <h3 className="font-semibold mb-2">
            Additional Information
          </h3>

          <p className="text-gray-600 mb-6">
            {internshipData.additionalInfo}
          </p>

          <h3 className="font-semibold mb-2">
            Number of Openings
          </h3>

          <p className="text-gray-600">
            {internshipData.numberOfOpening}
          </p>

        </div>

        {/* Apply Button */}
        <div className="p-6 flex justify-center">

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
          >
            Apply Now
          </button>

        </div>

      </div>

      {/* APPLY MODAL */}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

          <div className="bg-white rounded-lg max-w-xl w-full mx-4 p-6">

            <div className="flex justify-between items-center mb-4">

              <h2 className="text-xl font-bold">
                Apply to {internshipData.company}
              </h2>

              <button onClick={() => setIsModalOpen(false)}>
                <X />
              </button>

            </div>

            {/* Cover Letter */}
            <div className="mb-4">

              <label className="block mb-2 font-medium">
                Cover Letter
              </label>

              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full border p-3 rounded-lg text-black"
                rows={4}
              />

            </div>

            {/* Availability */}
            <div className="mb-6">

              <label className="block mb-2 font-medium">
                Availability
              </label>

              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full border p-3 rounded-lg text-black"
              >
                <option value="">Select</option>
                <option>Yes, I am available immediately</option>
                <option>No, I am currently on notice period</option>
                <option>No, I will have to serve notice period</option>
              </select>

            </div>

            <div className="flex justify-end">

              {user ? (
                <button
                  onClick={handlesubmitapplication}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg"
                >
                  Submit Application
                </button>
              ) : (
                <Link
                  href="/"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg"
                >
                  Login to Apply
                </Link>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Index;