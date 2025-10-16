-- Add karma field to UserProfile
ALTER TABLE "UserProfile" ADD COLUMN "karma" INTEGER NOT NULL DEFAULT 0;

-- Create KarmaLog table
CREATE TABLE "KarmaLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "previousKarma" INTEGER NOT NULL,
    "newKarma" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "KarmaLog_pkey" PRIMARY KEY ("id")
);

-- Create index on KarmaLog for efficient queries
CREATE INDEX "KarmaLog_userId_idx" ON "KarmaLog"("userId");
CREATE INDEX "KarmaLog_createdAt_idx" ON "KarmaLog"("createdAt");

-- Add foreign key constraint
ALTER TABLE "KarmaLog" ADD CONSTRAINT "KarmaLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
