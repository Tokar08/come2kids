# frozen_string_literal: true

# Moderation and feedback demo data (S5.01–S5.07, S4.09, S4.10). Loaded at the end of db/seeds.rb.
# Texts and dates follow the Figma frames, so the web screens can be compared with them one to one.
#
# Sign-in for local checks: every user below has the password DEMO_PASSWORD.
#   olena@gmail.com     — owner of Студія «Глина» (organization cabinet, S4.09 / S4.10)
#   andriy.m@gmail.com  — blocked user with an open appeal (S5.04)

DEMO_PASSWORD = "Demo12345"
kyiv = Time.find_zone("Europe/Kyiv")
at = ->(value) { kyiv.parse(value) }

moderator = User.find_by!(email: "moderator@come2kids.dev")
arts = Category.find_by!(slug: "arts")
sports = Category.find_by!(slug: "sports")
education = Category.find_by!(slug: "education")

demo_user = lambda do |email, first_name, last_name, created_at: at.call("2026-02-14 10:00")|
  User.find_or_create_by!(email: email) do |u|
    u.first_name = first_name
    u.last_name = last_name
    u.password = DEMO_PASSWORD
    u.platform_role = "user"
    u.is_active = true
    u.email_confirmed_at = created_at
    u.created_at = created_at
  end
end

olena = demo_user.call("olena@gmail.com", "Олена", "Коваль")
andriy = demo_user.call("andriy.m@gmail.com", "Андрій", "Мельник")
maria = demo_user.call("maria.lytvyn@gmail.com", "Марія", "Литвин")
iryna = demo_user.call("iryna.bondar@gmail.com", "Ірина", "Бондар")
coach = demo_user.call("coach@zirka.ua", "Тарас", "Гончар")
gambit = demo_user.call("info@gambit.kids", "Віктор", "Шевчук")
penzlyk = demo_user.call("hello@penzlyk.ua", "Софія", "Мороз")
theatre = demo_user.call("hello@kazka.theatre", "Наталія", "Савчук")
stribok = demo_user.call("hello@stribok.ua", "Максим", "Ткач")

demo_org = lambda do |slug, name, owner:, submitted_at:, **attrs|
  organization = Organization.find_or_create_by!(slug: slug) do |o|
    o.assign_attributes(attrs)
    o.owner_user = owner
    o.created_at = submitted_at
  end
  OrganizationTranslation.find_or_create_by!(organization: organization, locale: "uk") { |t| t.name = name }
  organization
end

puts "Creating moderation demo organizations..."
# Студія «Глина» waits for approval in S5.01. Its questions and reviews are seeded too: approve it in the
# moderation queue first, then sign in as its owner to see the organization cabinet (S4.09 / S4.10).
glyna = demo_org.call(
  "glyna-studio", "Студія «Глина»", owner: olena, submitted_at: at.call("2026-12-05 16:40"),
  status: "pending_approval", contact_email: "hello@glyna.studio", phone: "+380 44 123 45 67",
  website: "glyna.studio", city: "Київ", address: "вул. Хорива, 12"
)
OrganizationTranslation.where(organization: glyna, locale: "uk")
  .update_all(description: "Керамічна студія для дітей від 5 років: гончарний круг, ліплення й розпис посуду.")

zirka = demo_org.call(
  "zirka-academy", "Футбольна академія «Зірка»", owner: coach, submitted_at: at.call("2026-12-04 12:00"),
  status: "pending_approval", contact_email: "coach@zirka.ua", city: "Львів", address: "вул. Стрийська, 45"
)
gambit_school = demo_org.call(
  "gambit-chess", "Шахова школа «Гамбіт»", owner: gambit, submitted_at: at.call("2026-12-03 12:00"),
  status: "pending_approval", contact_email: "info@gambit.kids", city: "Одеса", address: "вул. Дерибасівська, 3"
)
demo_org.call(
  "penzlyk-art", "Арт-простір «Пензлик»", owner: penzlyk, submitted_at: at.call("2026-12-01 12:00"),
  status: "pending_approval", contact_email: "hello@penzlyk.ua", city: "Київ", address: "вул. Січових Стрільців, 7"
)
kazka = demo_org.call(
  "kazka-theatre", "Театр «Казка»", owner: theatre, submitted_at: at.call("2026-10-01 12:00"),
  status: "approved", approved_at: at.call("2026-10-02 12:00"), approved_by: moderator,
  contact_email: "hello@kazka.theatre", city: "Київ", address: "вул. Велика Васильківська, 20"
)
stribok_center = demo_org.call(
  "stribok-center", "Батутний центр «Стрибок»", owner: stribok, submitted_at: at.call("2026-09-01 12:00"),
  status: "blocked", blocked_at: at.call("2026-12-02 12:00"), blocked_by: moderator,
  block_reason: "Скарги батьків на безпеку: немає страхувальних сіток.",
  contact_email: "hello@stribok.ua", city: "Дніпро", address: "просп. Яворницького, 50"
)

demo_event = lambda do |organization, title, start_at:, status:, category:, created_by:, **attrs|
  translation = EventTranslation.joins(:event).find_by(events: { organization_id: organization.id }, locale: "uk", title: title)
  event = translation&.event || Event.create!(
    organization: organization, category: category, created_by: created_by, start_at: start_at,
    end_at: start_at + 2.hours, time_zone: "Europe/Kyiv", location_type: "offline", status: status, **attrs
  )
  EventTranslation.find_or_create_by!(event: event, locale: "uk") { |t| t.title = title }
  event
end

puts "Creating events under review..."
painting = demo_event.call(
  glyna, "Розпис новорічних іграшок", start_at: at.call("2026-12-20 11:00"), status: "under_review",
  category: arts, created_by: olena, city: "Київ", address: "вул. Хорива, 12", submitted_at: at.call("2026-12-05 16:40")
)
EventTranslation.where(event: painting).update_all(description: "Розписуємо керамічні ялинкові іграшки акриловими фарбами.")
TicketType.find_or_create_by!(event: painting, name: "Дитячий") { |t| t.price = 35_000; t.total_quantity = 30 }
demo_event.call(
  zirka, "Футбол для малюків 4–6", start_at: at.call("2027-01-10 10:00"), status: "under_review",
  category: sports, created_by: coach, city: "Львів", address: "вул. Стрийська, 45", submitted_at: at.call("2026-12-04 12:00")
)
demo_event.call(
  gambit_school, "Шаховий турнір «Перший хід»", start_at: at.call("2027-01-17 12:00"), status: "under_review",
  category: education, created_by: gambit, city: "Одеса", address: "вул. Дерибасівська, 3",
  submitted_at: at.call("2026-12-03 12:00")
)

puts "Creating event revisions..."
pottery = demo_event.call(
  glyna, "Гончарна майстерня для дітей", start_at: at.call("2026-12-14 11:00"), status: "published",
  category: arts, created_by: olena, city: "Київ", address: "вул. Хорива, 12", published_at: at.call("2026-11-20 12:00")
)
pottery_ticket = TicketType.find_or_create_by!(event: pottery, name: "Дитячий") { |t| t.price = 35_000; t.total_quantity = 40 }
EventRevision.find_or_create_by!(event: pottery, status: "under_review") do |r|
  r.submitted_by = olena
  r.created_at = at.call("2026-12-05 16:40")
  r.payload = {
    "start_at" => at.call("2026-12-21 12:00").utc.iso8601(3),
    "ticket_types" => [
      { "id" => pottery_ticket.id, "name" => "Дитячий", "price" => 38_000, "total_quantity" => 50,
        "sale_start_at" => nil, "sale_end_at" => nil }
    ]
  }
end

show = demo_event.call(
  kazka, "Новорічна вистава «Лісова казка»", start_at: at.call("2026-12-27 12:00"), status: "published",
  category: arts, created_by: theatre, city: "Київ", address: "вул. Велика Васильківська, 20",
  published_at: at.call("2026-11-15 12:00")
)
EventRevision.find_or_create_by!(event: show, status: "under_review") do |r|
  r.submitted_by = theatre
  r.created_at = at.call("2026-12-04 12:00")
  r.payload = { "city" => "Київ", "address" => "вул. Хрещатик, 26" }
end

puts "Creating appeals..."
unless andriy.blocked_at
  andriy.update!(blocked_at: at.call("2026-12-03 12:00"), blocked_by: moderator,
                 block_reason: "Порушення правил платформи: повторні неправдиві відгуки.")
end
Appeal.find_or_create_by!(target: andriy, status: "open") do |a|
  a.submitted_by = andriy
  a.message = "Відгуки писав після реальних відвідин, можу надати квитки. Прошу переглянути рішення."
  a.created_at = at.call("2026-12-05 12:00")
end
Appeal.find_or_create_by!(target: stribok_center, status: "open") do |a|
  a.submitted_by = stribok
  a.message = "Ми встановили сітки й пройшли перевірку. Додаємо акт огляду."
  a.created_at = at.call("2026-12-04 12:00")
end

puts "Creating questions and answers..."
question = lambda do |author, target, text, asked_at|
  Question.find_or_create_by!(author: author, target_type: target ? target.class.name : "Platform",
                              target_id: target&.id, text: text) { |q| q.created_at = asked_at }
end
answer = lambda do |to, author, text, answered_at|
  Answer.find_or_create_by!(question: to, author: author) { |a| a.text = text; a.created_at = answered_at }
end

two_days_ago = 2.days.ago
yesterday = 1.day.ago
question.call(andriy, nil, "Коли з’явиться оплата карткою на сайті?", two_days_ago)
refund = question.call(andriy, nil, "Як повернути кошти, якщо подію скасували?", two_days_ago - 1.hour)
answer.call(refund, moderator, "Якщо організатор скасував подію, кошти повертаються автоматично протягом 5 робочих днів.",
            yesterday)

birthday = question.call(andriy, glyna, "Чи проводите ви дні народження в студії?", two_days_ago)
answer.call(birthday, olena, "Так, звісно! Для супровідних дітей вхід вільний, окремий квиток не потрібен.", yesterday)
question.call(maria, glyna, "Чи є знижки для двох дітей з однієї родини?", two_days_ago - 1.hour)
question.call(iryna, pottery, "Чи можна прийти з молодшим братом, якому 4 роки?", two_days_ago - 2.hours)

puts "Creating organization reviews..."
OrganizationReview.find_or_create_by!(organization: glyna, user: iryna) do |r|
  r.rating = 5
  r.text = "Чудова організація, дитина вже просить ще. Єдине — було трохи тісно."
  r.created_at = at.call("2026-11-12 12:00")
end
OrganizationReview.find_or_create_by!(organization: glyna, user: maria) do |r|
  r.rating = 5
  r.text = "Донька в захваті! Інструкторка терпляча, усе пояснила, а чашку ми забрали через тиждень. Підемо ще."
  r.created_at = at.call("2026-11-12 13:00")
end

puts "Creating moderation and activity logs..."
[
  [ "Organization", kazka.id, "approved", nil, "2026-10-02 12:00" ],
  [ "Organization", stribok_center.id, "blocked", "Скарги батьків на безпеку: немає страхувальних сіток.", "2026-12-02 12:00" ],
  [ "User", andriy.id, "blocked", "Порушення правил платформи: повторні неправдиві відгуки.", "2026-12-03 12:00" ],
  [ "Event", show.id, "approved", nil, "2026-11-15 12:00" ]
].each do |entity_type, entity_id, decision, reason, created_at|
  ModerationLog.find_or_create_by!(entity_type: entity_type, entity_id: entity_id, decision: decision) do |log|
    log.moderator = moderator
    log.reason = reason
    log.created_at = at.call(created_at)
  end
end

begin
  ActivityLog.where(:request_id.in => %w[seed-b1c2d3e4-5678 seed-a9f8e7d6-1234]).delete_all
  ActivityLog.create!(
    timestamp: at.call("2026-12-05 17:10"), user_id: andriy.id, role: "user", action: "payment.status_changed",
    entity_type: "Payment", entity_id: "15", result: "success", ip: "203.0.113.10", request_id: "seed-b1c2d3e4-5678",
    user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    metadata: { order_id: 88, invoice_id: "261211A1B2C3", remote_status: "success", from_status: "pending", to_status: "paid" }
  )
  ActivityLog.create!(
    timestamp: at.call("2026-12-05 17:09"), user_id: andriy.id, role: "user", action: "user.login",
    entity_type: "User", entity_id: andriy.id.to_s, result: "success", ip: "203.0.113.10", request_id: "seed-a9f8e7d6-1234",
    user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", metadata: {}
  )
rescue StandardError => e
  puts "  - Skipping activity logs (MongoDB unavailable: #{e.class})"
end

puts "Moderation demo data created."
