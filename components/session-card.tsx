"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

interface SubSession {
  time: string;
  title: string;
  speaker?: string;
  panelists?: string[];
}

interface SessionCardProps {
  mainTitle: string;
  mainTime: string;
  sessions: SubSession[];
}

export function SessionCard({ mainTitle, mainTime, sessions }: SessionCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="relative w-full border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <Collapsible open={open} onOpenChange={setOpen}>
        {/* Sticky Header */}
        

        {/* Main Session Row */}
        <CardHeader className="bg-gray-100 border-b border-gray-200 py-3 px-4 flex gap-4 items-center">
          {/* Time column */}
          <div className="flex items-center gap-1 min-w-[150px] text-sm text-gray-700 font-medium">
            <Clock className="w-4 h-4 text-gray-500" />
            {mainTime}
          </div>

          {/* Title column */}
          <div className="flex-1 flex justify-between items-center">
            <CardTitle className="text-base font-semibold text-gray-800">
              {mainTitle}
            </CardTitle>

            {/* Show only Chevron Down on top (when closed) */}
            {!open && (
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full hover:bg-gray-200 transition-all ml-2"
                >
                  <ChevronDown className="w-5 h-5 transition-transform duration-200" />
                </Button>
              </CollapsibleTrigger>
            )}
          </div>
        </CardHeader>

        {/* Collapsible Content */}
        <AnimatePresence initial={false}>
          {open && (
            <CollapsibleContent asChild>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="relative"
              >
                <CardContent className="divide-y divide-gray-100 p-0">
                  {sessions.map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="p-4 hover:bg-gray-50 transition-colors duration-150 flex gap-4"
                    >
                      {/* Sub-session time */}
                      <div className="flex flex-col min-w-[150px] text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" />
                          {s.time}
                        </div>
                      </div>

                      {/* Sub-session details */}
                      <div className="flex-1">
                        <span className="text-xs text-gray-400 mt-1">
                          Lecture {i + 1}
                        </span>
                        <p className="text-sm font-medium text-gray-800 leading-snug">
                          {s.title}
                        </p>

                        {s.speaker && (
                          <p className="text-sm text-blue-700 mt-1">
                            <span className="font-semibold">Speaker:</span>{" "}
                            {s.speaker}
                          </p>
                        )}

                        {s.panelists && s.panelists.length > 0 && (
                          <div className="mt-2 bg-blue-50 border border-blue-100 rounded-md p-2">
                            <p className="text-xs text-gray-700">
                              <span className="font-semibold text-blue-700">
                                Panelists:
                              </span>{" "}
                              {s.panelists.join(", ")}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </CardContent>

                {/* Bottom Chevron Up button */}
                <div className="sticky bottom-0 flex justify-end bg-gradient-to-t from-white via-white/80 to-transparent p-3">
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full hover:bg-gray-200 transition-all"
                    >
                      <ChevronUp className="w-5 h-5 transition-transform duration-200" />
                    </Button>
                  </CollapsibleTrigger>
                </div>
              </motion.div>
            </CollapsibleContent>
          )}
        </AnimatePresence>
      </Collapsible>
    </Card>
  );
}
