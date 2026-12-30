"use client";

import React, { useState, useEffect } from "react";
import LayoutWrapper from "@/components/LayoutWrapper";
import { EventItem } from "@/data/mockData";
import { fetchEvents, createEventViaApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function EventsPage() {
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.role === "admin";

  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selected event for detail view modal
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Selected event for social share modal
  const [sharingEvent, setSharingEvent] = useState<EventItem | null>(null);
  const [activeShareMenuId, setActiveShareMenuId] = useState<string | null>(null);
  const [copyNotification, setCopyNotification] = useState<string | null>(null);

  // Social share helpers
  const handleShareWhatsApp = (event: EventItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const shareText = `🎓 *${event.title}*\n📅 Date: ${event.month} ${event.day}\n📍 Venue: ${event.location}${event.description ? `\n📝 ${event.description}` : ""}\n\n🔗 View details on Alumni Portal: ${origin}/events`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank");
  };

  const handleShareFacebook = (event: EventItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const eventUrl = `${origin}/events`;
    const quote = `Join us for ${event.title} on ${event.month} ${event.day} at ${event.location}!`;
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}&quote=${encodeURIComponent(quote)}`;
    window.open(url, "_blank", "width=600,height=500");
  };

  const handleShareLinkedIn = (event: EventItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const eventUrl = `${origin}/events`;
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`;
    window.open(url, "_blank", "width=600,height=600");
  };

  const handleShareInstagram = (event: EventItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const textToCopy = `🎓 ${event.title}\n📅 ${event.month} ${event.day} | ${event.location}\n${origin}/events`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
    }
    setCopyNotification("Event info copied! Opening Instagram to share in your Story, Bio, or DM...");
    setTimeout(() => {
      window.open("https://www.instagram.com/", "_blank");
    }, 1000);
  };

  const handleCopyLink = (event: EventItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const textToCopy = `${event.title} - ${event.month} ${event.day} at ${event.location}\n${origin}/events`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopyNotification("Event link copied to clipboard!");
      setTimeout(() => setCopyNotification(null), 3000);
    }
  };

  // New Event Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [month, setMonth] = useState("Nov");
  const [day, setDay] = useState("15");
  const [location, setLocation] = useState("");
  const [isVirtual, setIsVirtual] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await fetchEvents();
        setEvents(data);
      } catch (err) {
        console.error("Failed to load events:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadEvents();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      alert("Permission restricted: Only administrators can host events.");
      return;
    }
    if (!title.trim() || title.trim().length < 3) {
      alert("Event title must be at least 3 characters long.");
      return;
    }
    if (!location.trim() || location.trim().length < 2) {
      alert("Event location/venue must be at least 2 characters long.");
      return;
    }
    const dayNum = parseInt(day, 10);
    if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
      alert("Event day must be a valid number between 1 and 31.");
      return;
    }

    setIsSaving(true);
    const eventData: Omit<EventItem, "id"> = {
      title,
      month,
      day,
      location,
      isVirtual,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=400",
      description: description.trim(),
    };

    try {
      const savedEvent = await createEventViaApi(eventData);
      setEvents([savedEvent, ...events]);
    } catch (err) {
      const fallback: EventItem = { id: `event-${Date.now()}`, ...eventData };
      setEvents([fallback, ...events]);
    } finally {
      setIsSaving(false);
      setIsModalOpen(false);
      setTitle("");
      setLocation("");
      setImageUrl("");
      setDescription("");
    }
  };

  return (
    <LayoutWrapper>
      <div className="flex flex-col w-full px-4 gap-6 mt-4 pb-16 max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
              University Events
            </h1>
            <p className="font-body-md text-on-surface-variant mt-1">
              Find upcoming professional and social networking events hosted by the alumni community.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="self-start md:self-auto bg-primary text-on-primary hover:bg-primary/95 px-5 py-2.5 rounded-xl font-label-md font-bold shadow-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Host an Event
            </button>
          )}
        </div>

        {events.length === 0 ? (
          <div className="text-center py-16 bg-surface-container-lowest rounded-2xl shadow-sm border border-dashed border-outline-variant/30 mt-4 flex flex-col items-center justify-center p-6">
            <span className="material-symbols-outlined text-[48px] text-outline opacity-40">event_busy</span>
            <p className="font-headline-md text-on-surface mt-2 font-bold">No Events Scheduled</p>
            <p className="font-body-sm text-on-surface-variant mt-1 max-w-sm">
              There are currently no upcoming events scheduled on the portal.
            </p>
            {isAdmin ? (
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-4 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-label-md font-bold hover:bg-primary/90 transition-all cursor-pointer"
              >
                Host the First Event
              </button>
            ) : (
              <p className="mt-3 font-body-sm text-outline italic">
                Check back soon for upcoming gatherings and workshops.
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            {events.map((event) => (
              <div
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden flex flex-col group hover:shadow-lg transition-all duration-300 border border-surface-container hover:border-primary/40 cursor-pointer"
              >
                <div className="h-48 w-full relative overflow-hidden bg-surface-container">
                  {event.imageUrl ? (
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt={event.title}
                      src={event.imageUrl}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-primary/40">
                      <span className="material-symbols-outlined text-[48px]">calendar_month</span>
                    </div>
                  )}
                  {/* Date Badge */}
                  <div className="absolute top-3 left-3 bg-surface-container-lowest/95 backdrop-blur text-on-surface px-3 py-1.5 rounded-xl flex flex-col items-center justify-center min-w-[54px] shadow-md border border-surface-container-high/50">
                    <span className="font-label-sm text-label-sm uppercase text-error text-[11px] font-bold">
                      {event.month}
                    </span>
                    <span className="font-headline-md text-headline-md leading-none mt-1 text-primary">
                      {event.day}
                    </span>
                  </div>

                  {/* Mode Badge (Virtual / In-Person) */}
                  <div className="absolute top-3 right-3 bg-surface-container-lowest/95 backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm text-on-surface border border-surface-container-high/40">
                    <span className="material-symbols-outlined text-[14px] text-primary">
                      {event.isVirtual ? "videocam" : "location_on"}
                    </span>
                    <span>{event.isVirtual ? "Virtual" : "In-Person"}</span>
                  </div>
                </div>
                
                <div className="p-6 flex flex-col flex-1 gap-3">
                  <h3 className="font-headline-md text-on-surface line-clamp-1 font-bold group-hover:text-primary transition-colors">
                    {event.title}
                  </h3>

                  {/* Description preview */}
                  {event.description ? (
                    <p className="font-body-sm text-on-surface-variant line-clamp-2 text-xs leading-relaxed">
                      {event.description}
                    </p>
                  ) : (
                    <p className="font-body-sm text-on-surface-variant/70 text-xs italic line-clamp-1">
                      Click to view full event details and agenda.
                    </p>
                  )}
                  
                  <div className="flex flex-col gap-2 text-on-surface-variant font-body-sm text-body-sm mt-auto pt-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="material-symbols-outlined text-[16px] text-primary">
                        {event.isVirtual ? "videocam" : "location_on"}
                      </span>
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>

                  <div 
                    className="flex items-center gap-2 mt-2 pt-3 border-t border-surface-container-low relative" 
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => setSelectedEvent(event)}
                      className="flex-1 bg-primary text-on-primary hover:bg-primary/95 transition-all font-label-md py-2.5 rounded-xl flex items-center justify-center gap-1.5 font-bold text-xs shadow-sm cursor-pointer active:scale-98"
                      aria-label="View Event Details"
                    >
                      <span className="material-symbols-outlined text-[18px]">info</span>
                      View Details
                    </button>

                    <div className="relative">
                      <button
                        onClick={() => {
                          setCopyNotification(null);
                          setActiveShareMenuId(activeShareMenuId === event.id ? null : event.id);
                        }}
                        className={`px-3 py-2.5 rounded-xl font-label-md flex items-center justify-center gap-1 font-bold text-xs cursor-pointer transition-colors ${
                          activeShareMenuId === event.id
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                        }`}
                        aria-label="Share Event"
                        title="Share on WhatsApp, Facebook, Instagram, LinkedIn"
                      >
                        <span className="material-symbols-outlined text-[18px]">share</span>
                      </button>

                      {/* Inline Card Share Popover Menu */}
                      {activeShareMenuId === event.id && (
                        <div 
                          className="absolute bottom-12 right-0 z-30 bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container p-3 w-60 flex flex-col gap-1.5 animate-in fade-in zoom-in-95"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between pb-1.5 border-b border-surface-container-low px-1">
                            <span className="text-[11px] font-bold text-on-surface uppercase tracking-wider">Share To:</span>
                            <button 
                              onClick={() => setActiveShareMenuId(null)}
                              className="w-5 h-5 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container text-xs cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[14px]">close</span>
                            </button>
                          </div>

                          {/* WhatsApp */}
                          <button
                            onClick={() => {
                              handleShareWhatsApp(event);
                              setActiveShareMenuId(null);
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#25D366]/10 text-on-surface hover:text-[#25D366] transition-colors text-xs font-semibold cursor-pointer group text-left"
                          >
                            <div className="w-7 h-7 rounded-lg bg-[#25D366] flex items-center justify-center text-white shrink-0 shadow-sm">
                              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.16 8.16 0 0 1-1.25-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.51-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43s-.56-1.35-.77-1.85c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29z"/>
                              </svg>
                            </div>
                            <span>WhatsApp</span>
                          </button>

                          {/* LinkedIn */}
                          <button
                            onClick={() => {
                              handleShareLinkedIn(event);
                              setActiveShareMenuId(null);
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#0A66C2]/10 text-on-surface hover:text-[#0A66C2] transition-colors text-xs font-semibold cursor-pointer group text-left"
                          >
                            <div className="w-7 h-7 rounded-lg bg-[#0A66C2] flex items-center justify-center text-white shrink-0 shadow-sm">
                              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                              </svg>
                            </div>
                            <span>LinkedIn</span>
                          </button>

                          {/* Facebook */}
                          <button
                            onClick={() => {
                              handleShareFacebook(event);
                              setActiveShareMenuId(null);
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#1877F2]/10 text-on-surface hover:text-[#1877F2] transition-colors text-xs font-semibold cursor-pointer group text-left"
                          >
                            <div className="w-7 h-7 rounded-lg bg-[#1877F2] flex items-center justify-center text-white shrink-0 shadow-sm">
                              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                              </svg>
                            </div>
                            <span>Facebook</span>
                          </button>

                          {/* Instagram */}
                          <button
                            onClick={() => {
                              handleShareInstagram(event);
                              setActiveShareMenuId(null);
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#E4405F]/10 text-on-surface hover:text-[#E4405F] transition-colors text-xs font-semibold cursor-pointer group text-left"
                          >
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white shrink-0 shadow-sm">
                              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                              </svg>
                            </div>
                            <span>Instagram</span>
                          </button>

                          {/* Copy Link */}
                          <button
                            onClick={() => {
                              handleCopyLink(event);
                              setActiveShareMenuId(null);
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-surface-container text-on-surface transition-colors text-xs font-semibold cursor-pointer group text-left border-t border-surface-container-low mt-0.5 pt-2"
                          >
                            <div className="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface shrink-0">
                              <span className="material-symbols-outlined text-[15px]">content_copy</span>
                            </div>
                            <span>Copy Link</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Event Modal - Admin Only */}
        {isModalOpen && isAdmin && (
          <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl border border-surface-container max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
                <h2 className="font-headline-md text-on-surface font-bold">Host a New Event</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer text-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <form onSubmit={handleCreateEvent} className="flex flex-col gap-4">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Annual Alumni Meetup 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Month
                    </label>
                    <select
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                    >
                      {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Day
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={day}
                      onChange={(e) => setDay(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Location / Venue *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Auditorium Hall or Virtual / Zoom"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isVirtual"
                    checked={isVirtual}
                    onChange={(e) => setIsVirtual(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <label htmlFor="isVirtual" className="font-body-sm text-on-surface text-xs font-semibold cursor-pointer">
                    This is an online / virtual event
                  </label>
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Banner Image URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/banner.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Event Description (optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide details about the schedule, agenda, speakers, or topics covered..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>

                <div className="flex gap-3 justify-end mt-2 pt-2 border-t border-surface-container">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg font-label-md text-on-surface hover:bg-surface-container cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-lg font-label-md bg-primary text-on-primary hover:bg-primary/90 font-bold cursor-pointer text-xs disabled:opacity-50"
                  >
                    {isSaving ? "Creating..." : "Create Event"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Event Detail Modal */}
        {selectedEvent && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedEvent(null)}
          >
            <div
              className="bg-surface-container-lowest rounded-3xl max-w-lg w-full shadow-2xl border border-surface-container overflow-hidden max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Banner / Cover Image */}
              <div className="relative h-52 sm:h-60 w-full bg-surface-container flex-shrink-0">
                {selectedEvent.imageUrl ? (
                  <img
                    src={selectedEvent.imageUrl}
                    alt={selectedEvent.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-primary/40 bg-surface-container-high">
                    <span className="material-symbols-outlined text-[64px]">calendar_month</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                {/* Close Button */}
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer shadow-md"
                  aria-label="Close modal"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>

                {/* Floating Date & Type Badges */}
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-surface-container-lowest/95 backdrop-blur text-on-surface px-3 py-1.5 rounded-xl flex flex-col items-center justify-center min-w-[56px] shadow-lg border border-white/20">
                      <span className="font-label-sm uppercase text-error text-[11px] font-black tracking-wider">
                        {selectedEvent.month}
                      </span>
                      <span className="font-headline-md leading-none mt-0.5 text-primary font-bold">
                        {selectedEvent.day}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/25 backdrop-blur text-white shadow-sm">
                      <span className="material-symbols-outlined text-[15px]">
                        {selectedEvent.isVirtual ? "videocam" : "location_on"}
                      </span>
                      {selectedEvent.isVirtual ? "Virtual Event" : "In-Person Event"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal Content Scrollable Area */}
              <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-on-surface leading-tight">
                    {selectedEvent.title}
                  </h2>
                </div>

                {/* Metadata Chips / Key Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-surface-container-low rounded-2xl border border-surface-container">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Scheduled Date</p>
                      <p className="text-sm font-bold text-on-surface">{selectedEvent.month} {selectedEvent.day}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px]">
                        {selectedEvent.isVirtual ? "videocam" : "pin_drop"}
                      </span>
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Venue / Location</p>
                      <p className="text-sm font-bold text-on-surface truncate" title={selectedEvent.location}>
                        {selectedEvent.location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detailed Description */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-on-surface font-bold text-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary">description</span>
                    <h3>Event Description & Agenda</h3>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container-low/60 border border-surface-container text-on-surface-variant text-sm leading-relaxed whitespace-pre-line">
                    {selectedEvent.description && selectedEvent.description.trim().length > 0 ? (
                      selectedEvent.description
                    ) : (
                      <div className="space-y-2 text-on-surface-variant/80">
                        <p>
                          Join fellow students and alumni for <span className="font-semibold text-on-surface">{selectedEvent.title}</span>!
                        </p>
                        <p>
                          This session provides an engaging opportunity to network, exchange industry experiences, and foster connections within the university community.
                        </p>
                        <p className="text-xs text-outline italic">
                          Specific schedule, speaker lineups, and meeting details will be communicated to attendees closer to the event date.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                {/* Direct Social Share Buttons inside Event Details */}
                <div className="flex flex-col gap-3 p-4 rounded-2xl bg-surface-container-low border border-surface-container">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-on-surface font-bold text-sm">
                      <span className="material-symbols-outlined text-[18px] text-primary">share</span>
                      <h4>Share this Event</h4>
                    </div>
                    {copyNotification && (
                      <span className="text-[11px] font-semibold text-primary animate-in fade-in flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        {copyNotification}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {/* WhatsApp */}
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(selectedEvent)}
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-[#25D366]/10 border border-surface-container hover:border-[#25D366]/40 transition-all cursor-pointer group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#25D366] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform mb-1.5">
                        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.16 8.16 0 0 1-1.25-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.51-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43s-.56-1.35-.77-1.85c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29z"/>
                        </svg>
                      </div>
                      <span className="text-[11px] font-bold text-on-surface group-hover:text-[#25D366]">WhatsApp</span>
                    </button>

                    {/* LinkedIn */}
                    <button
                      type="button"
                      onClick={() => handleShareLinkedIn(selectedEvent)}
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-[#0A66C2]/10 border border-surface-container hover:border-[#0A66C2]/40 transition-all cursor-pointer group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#0A66C2] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform mb-1.5">
                        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                        </svg>
                      </div>
                      <span className="text-[11px] font-bold text-on-surface group-hover:text-[#0A66C2]">LinkedIn</span>
                    </button>

                    {/* Facebook */}
                    <button
                      type="button"
                      onClick={() => handleShareFacebook(selectedEvent)}
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-[#1877F2]/10 border border-surface-container hover:border-[#1877F2]/40 transition-all cursor-pointer group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#1877F2] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform mb-1.5">
                        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                      </div>
                      <span className="text-[11px] font-bold text-on-surface group-hover:text-[#1877F2]">Facebook</span>
                    </button>

                    {/* Instagram */}
                    <button
                      type="button"
                      onClick={() => handleShareInstagram(selectedEvent)}
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-lowest hover:bg-[#E4405F]/10 border border-surface-container hover:border-[#E4405F]/40 transition-all cursor-pointer group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform mb-1.5">
                        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                      </div>
                      <span className="text-[11px] font-bold text-on-surface group-hover:text-[#E4405F]">Instagram</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-surface-container">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(selectedEvent)}
                      className="w-full py-2 px-3 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-xs font-semibold text-on-surface flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">content_copy</span>
                      Copy Event Link & Details
                    </button>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 px-6 border-t border-surface-container bg-surface-container-lowest flex items-center justify-between gap-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCopyNotification(null);
                    setSharingEvent(selectedEvent);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-surface-container text-on-surface hover:bg-surface-container text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">share</span>
                  Share Dialog
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-6 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary/95 text-xs font-bold cursor-pointer transition-all shadow-sm active:scale-95"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Social Share Modal (WhatsApp, LinkedIn, Facebook, Instagram) */}
        {sharingEvent && (
          <div
            className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
            onClick={() => {
              setSharingEvent(null);
              setCopyNotification(null);
            }}
          >
            <div
              className="bg-surface-container-lowest rounded-3xl max-w-md w-full shadow-2xl border border-surface-container overflow-hidden flex flex-col p-6 animate-in zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                <div>
                  <h3 className="font-headline-md text-on-surface font-bold text-lg">Share Event</h3>
                  <p className="font-body-sm text-on-surface-variant text-xs mt-0.5">
                    Share with peers, alumni networks, and social channels
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSharingEvent(null);
                    setCopyNotification(null);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer text-on-surface-variant transition-colors"
                  aria-label="Close share dialog"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {/* Event Mini Preview */}
              <div className="mt-4 p-3 rounded-2xl bg-surface-container-low border border-surface-container flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex flex-col items-center justify-center flex-shrink-0 font-bold border border-primary/20">
                  <span className="text-[10px] uppercase text-error font-extrabold">{sharingEvent.month}</span>
                  <span className="text-sm leading-tight text-primary font-bold">{sharingEvent.day}</span>
                </div>
                <div className="overflow-hidden flex-1">
                  <h4 className="text-xs font-bold text-on-surface truncate">{sharingEvent.title}</h4>
                  <p className="text-[11px] text-on-surface-variant truncate mt-0.5 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px] text-primary">
                      {sharingEvent.isVirtual ? "videocam" : "location_on"}
                    </span>
                    {sharingEvent.location}
                  </p>
                </div>
              </div>

              {/* Notification Banner */}
              {copyNotification && (
                <div className="mt-3 p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span className="flex-1">{copyNotification}</span>
                </div>
              )}

              {/* Social Channels 2x2 Grid */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                {/* WhatsApp */}
                <button
                  onClick={() => handleShareWhatsApp(sharingEvent)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low hover:bg-[#25D366]/10 border border-surface-container hover:border-[#25D366]/40 transition-all cursor-pointer group text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#25D366] flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.16 8.16 0 0 1-1.25-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.51-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43s-.56-1.35-.77-1.85c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29z"/>
                    </svg>
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-on-surface group-hover:text-[#25D366] transition-colors">WhatsApp</p>
                    <p className="text-[10px] text-on-surface-variant truncate">Chats & Groups</p>
                  </div>
                </button>

                {/* LinkedIn */}
                <button
                  onClick={() => handleShareLinkedIn(sharingEvent)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low hover:bg-[#0A66C2]/10 border border-surface-container hover:border-[#0A66C2]/40 transition-all cursor-pointer group text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0A66C2] flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-on-surface group-hover:text-[#0A66C2] transition-colors">LinkedIn</p>
                    <p className="text-[10px] text-on-surface-variant truncate">Post to Network</p>
                  </div>
                </button>

                {/* Facebook */}
                <button
                  onClick={() => handleShareFacebook(sharingEvent)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low hover:bg-[#1877F2]/10 border border-surface-container hover:border-[#1877F2]/40 transition-all cursor-pointer group text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#1877F2] flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-on-surface group-hover:text-[#1877F2] transition-colors">Facebook</p>
                    <p className="text-[10px] text-on-surface-variant truncate">Feed & Stories</p>
                  </div>
                </button>

                {/* Instagram */}
                <button
                  onClick={() => handleShareInstagram(sharingEvent)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low hover:bg-[#E4405F]/10 border border-surface-container hover:border-[#E4405F]/40 transition-all cursor-pointer group text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-on-surface group-hover:text-[#E4405F] transition-colors">Instagram</p>
                    <p className="text-[10px] text-on-surface-variant truncate">Story / Bio / DM</p>
                  </div>
                </button>
              </div>

              {/* Direct Copy Link Section */}
              <div className="mt-4 pt-3 border-t border-surface-container flex flex-col gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Copy Event Link
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-surface-container-low px-3 py-2 rounded-xl border border-surface-container text-xs text-on-surface-variant truncate">
                    {typeof window !== "undefined" ? `${window.location.origin}/events` : "https://alumniportal.edu/events"}
                  </div>
                  <button
                    onClick={() => handleCopyLink(sharingEvent)}
                    className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/95 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                  >
                    <span className="material-symbols-outlined text-[16px]">content_copy</span>
                    Copy Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}
